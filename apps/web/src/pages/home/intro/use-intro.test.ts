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

describe('willPlayIntro', () => {
  it('서버가 오늘 키워드를 아직 안 봤다고 하면 틀고, 봤다고 하면 틀지 않는다', async () => {
    const { willPlayIntro } = await loadIntro();

    expect(willPlayIntro(false, false)).toBe(true);
    expect(willPlayIntro(false, true)).toBe(false);
  });

  it('서버 기록을 모르면 앱을 연 뒤 처음 들어온 홈에서만 튼다', async () => {
    const { useIntro, willPlayIntro, playIntro } = await loadIntro();
    playIntro.mockImplementation((_root, onComplete) => {
      onComplete();
      return () => {};
    });

    expect(willPlayIntro(false)).toBe(true);

    renderHook(() => useIntro(makeRootRef(), { isEntry: true }));

    expect(willPlayIntro(false)).toBe(false);
  });

  it('촬영에서 보내고 돌아온 홈이면 안 봤어도 틀지 않는다', async () => {
    const { willPlayIntro } = await loadIntro();

    expect(willPlayIntro(true, false)).toBe(false);
  });
});

describe('useIntro', () => {
  it('처음 들어올 때 트는 진입이면 틀고, 끝까지 틀면 봤다고 알린다', async () => {
    const { useIntro, playIntro } = await loadIntro();
    playIntro.mockImplementation((_root, onComplete) => {
      onComplete();
      return () => {};
    });
    const onSeen = vi.fn();

    renderHook(() => useIntro(makeRootRef(), { isEntry: true, onSeen }));

    expect(playIntro).toHaveBeenCalledTimes(1);
    expect(onSeen).toHaveBeenCalledTimes(1);
  });

  it('트는 진입이 아니면 틀지 않고 알리지도 않는다', async () => {
    const { useIntro, playIntro } = await loadIntro();
    const onSeen = vi.fn();

    renderHook(() => useIntro(makeRootRef(), { isEntry: false, onSeen }));

    expect(playIntro).not.toHaveBeenCalled();
    expect(onSeen).not.toHaveBeenCalled();
  });

  it('끝나기 전에 화면이 사라지면 봤다고 알리지 않아 다음 진입에서 다시 튼다', async () => {
    const { useIntro, willPlayIntro, playIntro } = await loadIntro();
    const onSeen = vi.fn();

    renderHook(() => useIntro(makeRootRef(), { isEntry: true, onSeen })).unmount();

    expect(playIntro).toHaveBeenCalledTimes(1);
    expect(onSeen).not.toHaveBeenCalled();
    expect(willPlayIntro(false)).toBe(true);
  });

  it('촬영에서 보내고 돌아온 홈이면 틀지 않고 봤다고 알린다', async () => {
    const { useIntro, willPlayIntro, playIntro } = await loadIntro();
    const onSeen = vi.fn();

    renderHook(() => useIntro(makeRootRef(), { isEntry: false, isSkipped: true, onSeen }));

    expect(playIntro).not.toHaveBeenCalled();
    expect(onSeen).toHaveBeenCalledTimes(1);
    expect(willPlayIntro(false)).toBe(false);
  });

  it('다시 틀기를 누르면 이미 본 뒤여도, 보내고 돌아온 홈이어도 튼다', async () => {
    const { useIntro, playIntro } = await loadIntro();
    const rootRef = makeRootRef();

    const { rerender } = renderHook(
      ({ replayCount }) => useIntro(rootRef, { isEntry: false, replayCount, isSkipped: true }),
      { initialProps: { replayCount: 0 } },
    );

    expect(playIntro).not.toHaveBeenCalled();

    rerender({ replayCount: 1 });

    expect(playIntro).toHaveBeenCalledTimes(1);
  });

  it('인트로가 실패해도 화면은 깨지지 않고 콘솔에만 남긴다', async () => {
    const { useIntro, playIntro } = await loadIntro();
    playIntro.mockImplementation(() => {
      throw new Error('animate 실패');
    });

    expect(() => renderHook(() => useIntro(makeRootRef(), { isEntry: true }))).not.toThrow();
    expect(console.error).toHaveBeenCalledWith('홈 인트로를 틀지 못했습니다.', expect.any(Error));
  });
});
