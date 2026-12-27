import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useOffsetAboveInput } from './use-offset-above-input';

let viewport: EventTarget;
let parent: HTMLDivElement;
let content: HTMLDivElement;
let input: HTMLDivElement;

function placeAt(element: HTMLElement, top: number) {
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({ top } as DOMRect);
}

beforeEach(() => {
  vi.useFakeTimers();
  viewport = new EventTarget();
  vi.stubGlobal('visualViewport', viewport);
  parent = document.createElement('div');
  content = document.createElement('div');
  input = document.createElement('div');
  parent.append(content);
  // 사진 묶음은 화면 위에서 100px에 있고 높이가 300px이라 아래 끝이 400px이다
  placeAt(parent, 100);
  vi.spyOn(content, 'offsetHeight', 'get').mockReturnValue(300);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

function renderOffset(initialInput: HTMLElement | null) {
  return renderHook(({ raised }) => useOffsetAboveInput({ current: content }, raised), {
    initialProps: { raised: initialInput },
  });
}

describe('useOffsetAboveInput', () => {
  it('입력창이 키보드 위에 뜨면 사진 아래 끝이 입력창 16px 위에 오도록 내릴 거리를 돌려준다', () => {
    placeAt(input, 600);
    const { result } = renderOffset(input);

    act(() => vi.advanceTimersByTime(20));

    expect(result.current).toBe(184);
  });

  it('페이지가 밀려 입력창 자리가 바뀌면 다시 잰다', () => {
    placeAt(input, 600);
    const { result } = renderOffset(input);
    act(() => vi.advanceTimersByTime(20));

    placeAt(input, 500);
    act(() => {
      viewport.dispatchEvent(new Event('scroll'));
    });

    expect(result.current).toBe(84);
  });

  it('사진이 이미 입력창 바로 위에 있거나 겹치면 내리지 않는다', () => {
    placeAt(input, 380);
    const { result } = renderOffset(input);

    act(() => vi.advanceTimersByTime(20));

    expect(result.current).toBe(0);
  });

  it('입력창이 내려오면 제자리로 돌아온다', () => {
    placeAt(input, 600);
    const { result, rerender } = renderOffset(input);
    act(() => vi.advanceTimersByTime(20));

    rerender({ raised: null });

    expect(result.current).toBe(0);
  });
});
