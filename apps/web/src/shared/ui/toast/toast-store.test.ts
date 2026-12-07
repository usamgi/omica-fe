import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TOAST_DURATION_MS, useToastStore } from './toast-store';

describe('toast-store', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('띄운 문구를 2.2초 뒤에 닫는다', () => {
    useToastStore.getState().show('링크를 복사했어요');

    expect(useToastStore.getState()).toMatchObject({ message: '링크를 복사했어요', isOpen: true });

    vi.advanceTimersByTime(TOAST_DURATION_MS - 1);
    expect(useToastStore.getState().isOpen).toBe(true);

    vi.advanceTimersByTime(1);
    expect(useToastStore.getState().isOpen).toBe(false);
  });

  it('떠 있는 중에 다시 띄우면 문구를 바꾸고 시간을 새로 센다', () => {
    useToastStore.getState().show('첫 문구');
    vi.advanceTimersByTime(TOAST_DURATION_MS - 100);

    useToastStore.getState().show('둘째 문구');
    vi.advanceTimersByTime(TOAST_DURATION_MS - 1);

    expect(useToastStore.getState()).toMatchObject({ message: '둘째 문구', isOpen: true });

    vi.advanceTimersByTime(1);
    expect(useToastStore.getState().isOpen).toBe(false);
  });

  it('닫힌 뒤에도 문구를 남겨 사라지는 동안 글자가 보이게 한다', () => {
    useToastStore.getState().show('링크를 복사했어요');
    vi.advanceTimersByTime(TOAST_DURATION_MS);

    expect(useToastStore.getState().message).toBe('링크를 복사했어요');
  });

  it('체크를 빼라고 하지 않으면 체크를 붙인다', () => {
    useToastStore.setState({ hasCheck: false });

    useToastStore.getState().show('Apple 연결을 해제했어요');

    expect(useToastStore.getState().hasCheck).toBe(true);
  });

  it('체크를 빼고 띄운 뒤 다시 띄우면 체크가 돌아온다', () => {
    useToastStore.getState().show('연결하지 못했어요. 다시 시도해 주세요', { hasCheck: false });
    expect(useToastStore.getState().hasCheck).toBe(false);

    useToastStore.getState().show('Apple 계정을 연결했어요');
    expect(useToastStore.getState().hasCheck).toBe(true);
  });

  it('같은 문구를 다시 띄워도 새 알림으로 센다', () => {
    useToastStore.getState().show('링크를 복사했어요');
    const firstCount = useToastStore.getState().showCount;

    useToastStore.getState().show('링크를 복사했어요');

    expect(useToastStore.getState().showCount).not.toBe(firstCount);
  });
});
