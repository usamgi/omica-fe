import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useCaptionKeyboard } from './use-caption-keyboard';

const SCREEN_HEIGHT = 874;
const KEYBOARD_HEIGHT = 403;
const KEYBOARD_OPEN = { height: SCREEN_HEIGHT - KEYBOARD_HEIGHT };

const scrollIntoView = vi.fn();
let viewport: EventTarget & { height: number; offsetTop: number; scale: number };
let input: HTMLInputElement;

beforeEach(() => {
  vi.useFakeTimers();
  viewport = Object.assign(new EventTarget(), { height: SCREEN_HEIGHT, offsetTop: 0, scale: 1 });
  vi.stubGlobal('visualViewport', viewport);
  vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(SCREEN_HEIGHT);
  document.documentElement.scrollIntoView = scrollIntoView;
  input = document.createElement('input');
  document.body.append(input);
});

afterEach(() => {
  input.remove();
  scrollIntoView.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
  Reflect.deleteProperty(document.documentElement, 'scrollIntoView');
});

function changeViewport(change: Partial<typeof viewport>) {
  act(() => {
    Object.assign(viewport, change);
    viewport.dispatchEvent(new Event('resize'));
  });
}

function isDragBlocked(target: Element) {
  const event = Object.assign(new Event('touchmove', { bubbles: true, cancelable: true }), {
    touches: [{}],
  });
  target.dispatchEvent(event);

  return event.defaultPrevented;
}

describe('useCaptionKeyboard 높이와 페이지', () => {
  it('키보드가 올라오면 가린 높이를, 내려가면 0을 돌려준다', () => {
    const { result } = renderHook(() => useCaptionKeyboard());
    expect(result.current).toBe(0);

    changeViewport(KEYBOARD_OPEN);
    expect(result.current).toBe(KEYBOARD_HEIGHT);
    expect(scrollIntoView).not.toHaveBeenCalled();

    changeViewport({ height: SCREEN_HEIGHT });
    expect(result.current).toBe(0);
  });

  it('페이지가 밀리면 되돌리고, 밀린 동안에도 높이를 맞게 돌려준다', () => {
    const { result } = renderHook(() => useCaptionKeyboard());

    changeViewport({ ...KEYBOARD_OPEN, offsetTop: KEYBOARD_HEIGHT });

    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'instant' });
    expect(result.current).toBe(KEYBOARD_HEIGHT);
  });

  it('두 손가락으로 확대한 것은 키보드로 보지 않고, 확대한 화면을 옮길 수 있다', () => {
    const { result } = renderHook(() => useCaptionKeyboard());

    changeViewport({ height: SCREEN_HEIGHT / 2, offsetTop: 100, scale: 2 });

    expect(result.current).toBe(0);
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(isDragBlocked(document.body)).toBe(false);
  });

  it('키보드가 떠 있는 동안 페이지는 끌리지 않고, 넘치는 한마디는 옆으로 밀 수 있다', () => {
    renderHook(() => useCaptionKeyboard());
    expect(isDragBlocked(document.body)).toBe(false);

    changeViewport(KEYBOARD_OPEN);
    expect(isDragBlocked(document.body)).toBe(true);
    expect(isDragBlocked(input)).toBe(true);

    Object.defineProperty(input, 'scrollWidth', { value: 500 });
    expect(isDragBlocked(input)).toBe(false);

    changeViewport({ height: SCREEN_HEIGHT });
    expect(isDragBlocked(document.body)).toBe(false);
  });
});

describe('useCaptionKeyboard 입력창 감추기', () => {
  beforeEach(() => vi.stubGlobal('CSS', { supports: () => true }));

  it('누르면 키보드가 자리 잡을 때까지 투명하고, 다시 눌러도 같다', () => {
    renderHook(() => useCaptionKeyboard());

    input.focus();
    changeViewport(KEYBOARD_OPEN);
    vi.advanceTimersByTime(200);
    expect(input.style.opacity).toBe('0');
    vi.runAllTimers();
    expect(input.style.opacity).toBe('');

    changeViewport({ height: SCREEN_HEIGHT });
    input.dispatchEvent(new Event('touchend', { bubbles: true }));
    expect(input.style.opacity).toBe('0');
    vi.runAllTimers();
    expect(input.style.opacity).toBe('');
  });

  it('자동 포커스 직후에 눌러도 먼저 걸린 짧은 대기가 일찍 보이게 하지 않는다', () => {
    input.focus();
    renderHook(() => useCaptionKeyboard());
    vi.advanceTimersByTime(500);

    input.dispatchEvent(new Event('touchend', { bubbles: true }));
    vi.advanceTimersByTime(500);

    expect(input.style.opacity).toBe('0');
  });

  it('화면을 떠나면 바로 다시 보인다', () => {
    const { unmount } = renderHook(() => useCaptionKeyboard());
    input.focus();

    unmount();

    expect(input.style.opacity).toBe('');
  });

  it('iOS가 아니면 투명하게 하지 않는다', () => {
    vi.stubGlobal('CSS', { supports: () => false });
    renderHook(() => useCaptionKeyboard());

    input.focus();

    expect(input.style.opacity).toBe('');
  });
});
