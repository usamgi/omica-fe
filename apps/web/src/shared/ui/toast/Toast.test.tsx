import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Toast } from './Toast';
import { TOAST_DURATION_MS, useToastStore } from './toast-store';

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useToastStore.setState({
      showCount: 0,
      message: '',
      hasCheck: true,
      hasError: false,
      isOpen: false,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('띄우면 화면 낭독기가 문구를 읽고, 2.2초 뒤에는 읽을 문구가 남지 않는다', () => {
    render(<Toast />);
    const status = screen.getByRole('status');

    act(() => useToastStore.getState().show('링크를 복사했어요'));
    expect(status).toHaveTextContent('링크를 복사했어요');

    act(() => vi.advanceTimersByTime(TOAST_DURATION_MS));
    expect(status).toBeEmptyDOMElement();
  });

  it('같은 문구를 다시 띄우면 읽을 문구를 새로 만든다', () => {
    render(<Toast />);
    const status = screen.getByRole('status');

    act(() => useToastStore.getState().show('링크를 복사했어요'));
    const firstAnnouncement = status.firstElementChild;

    act(() => useToastStore.getState().show('링크를 복사했어요'));

    expect(status).toHaveTextContent('링크를 복사했어요');
    expect(status.firstElementChild).not.toBe(firstAnnouncement);
  });

  it('체크를 빼고 띄우면 체크 아이콘이 없다', () => {
    const { container } = render(<Toast />);

    act(() => useToastStore.getState().show('연결하지 못했어요', { hasCheck: false }));

    expect(container.querySelector('svg')).toBeNull();
  });

  it('느낌표를 붙여 띄우면 체크 대신 느낌표 아이콘 하나만 보인다', () => {
    const { container } = render(<Toast />);

    act(() => useToastStore.getState().show('아직 잠긴 그룹이에요', { hasError: true }));

    const icons = container.querySelectorAll('svg');
    expect(icons).toHaveLength(1);
    expect(icons[0]).toHaveAttribute('viewBox', '0 0 16 16');
  });
});
