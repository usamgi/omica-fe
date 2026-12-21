import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { usePhotoToast } from './use-photo-toast';

describe('usePhotoToast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('띄운 문구는 2.2초 동안 보이고 사라진다', () => {
    const { result } = renderHook(() => usePhotoToast());

    act(() => result.current.show('이모티콘을 숨겼어요'));
    act(() => vi.advanceTimersByTime(2199));
    expect(result.current.toast).toMatchObject({ message: '이모티콘을 숨겼어요', isOpen: true });

    act(() => vi.advanceTimersByTime(1));
    expect(result.current.toast.isOpen).toBe(false);
  });

  it('떠 있는 중에 다시 띄우면 문구를 바꾸고 2.2초를 새로 센다', () => {
    const { result } = renderHook(() => usePhotoToast());

    act(() => result.current.show('첫 문구'));
    act(() => vi.advanceTimersByTime(2000));
    act(() => result.current.show('둘째 문구'));
    act(() => vi.advanceTimersByTime(2000));

    expect(result.current.toast).toMatchObject({ message: '둘째 문구', isOpen: true });
  });

  it('같은 문구를 다시 띄우면 새 알림으로 센다', () => {
    const { result } = renderHook(() => usePhotoToast());

    act(() => result.current.show('같은 문구'));
    const firstCount = result.current.toast.showCount;
    act(() => result.current.show('같은 문구'));

    expect(result.current.toast.showCount).toBe(firstCount + 1);
  });
});
