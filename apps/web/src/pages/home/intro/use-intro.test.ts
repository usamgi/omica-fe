import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./play-intro', () => ({ playIntro: vi.fn() }));

/** 튼 적이 있는지는 모듈 전역 값이라, 테스트마다 모듈을 새로 불러 앱을 처음 연 상태로 시작합니다. */
async function loadIntro() {
  vi.resetModules();
  const { useIntro, willPlayIntro } = await import('./use-intro');
  const { playIntro } = await import('./play-intro');
  vi.mocked(playIntro).mockReset();

  return { useIntro, willPlayIntro, playIntro: vi.mocked(playIntro) };
}

/** jsdom에는 `animate`가 없어서 그대로 두면 늘 틀지 않습니다. */
function makeRootRef() {
  const root = document.createElement('main');
  root.animate = vi.fn();

  return { current: root };
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useIntro', () => {
  it('앱을 열고 처음 들어온 홈이면 인트로를 튼다', async () => {
    const { useIntro, willPlayIntro, playIntro } = await loadIntro();

    expect(willPlayIntro(false)).toBe(true);

    renderHook(() => useIntro(makeRootRef()));

    expect(playIntro).toHaveBeenCalledTimes(1);
  });

  it('끝까지 튼 뒤 다시 들어온 홈이면 틀지 않는다', async () => {
    const { useIntro, willPlayIntro, playIntro } = await loadIntro();
    playIntro.mockImplementation((_root, onComplete) => {
      onComplete();
      return () => {};
    });

    renderHook(() => useIntro(makeRootRef())).unmount();
    renderHook(() => useIntro(makeRootRef()));

    expect(willPlayIntro(false)).toBe(false);
    expect(playIntro).toHaveBeenCalledTimes(1);
  });

  it('끝나기 전에 화면이 사라지면 튼 것으로 치지 않아 다음 진입에서 다시 튼다', async () => {
    const { useIntro, willPlayIntro, playIntro } = await loadIntro();

    renderHook(() => useIntro(makeRootRef())).unmount();

    expect(willPlayIntro(false)).toBe(true);

    renderHook(() => useIntro(makeRootRef()));

    expect(playIntro).toHaveBeenCalledTimes(2);
  });

  it('촬영에서 보내고 돌아온 홈이면 틀지 않고, 그 뒤 들어온 홈에서도 틀지 않는다', async () => {
    const { useIntro, willPlayIntro, playIntro } = await loadIntro();

    expect(willPlayIntro(true)).toBe(false);

    renderHook(() => useIntro(makeRootRef(), 0, true)).unmount();
    renderHook(() => useIntro(makeRootRef()));

    expect(willPlayIntro(false)).toBe(false);
    expect(playIntro).not.toHaveBeenCalled();
  });

  it('다시 틀기를 누르면 이미 튼 뒤여도, 보내고 돌아온 홈이어도 튼다', async () => {
    const { useIntro, playIntro } = await loadIntro();
    playIntro.mockImplementation((_root, onComplete) => {
      onComplete();
      return () => {};
    });
    const rootRef = makeRootRef();

    const { rerender } = renderHook(({ replayCount }) => useIntro(rootRef, replayCount, true), {
      initialProps: { replayCount: 0 },
    });

    expect(playIntro).not.toHaveBeenCalled();

    rerender({ replayCount: 1 });

    expect(playIntro).toHaveBeenCalledTimes(1);
  });

  it('인트로가 실패해도 화면은 깨지지 않고 콘솔에만 남긴다', async () => {
    const { useIntro, playIntro } = await loadIntro();
    playIntro.mockImplementation(() => {
      throw new Error('animate 실패');
    });

    expect(() => renderHook(() => useIntro(makeRootRef()))).not.toThrow();
    expect(console.error).toHaveBeenCalledWith('홈 인트로를 틀지 못했습니다.', expect.any(Error));
  });
});
