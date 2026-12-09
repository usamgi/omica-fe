import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { Toast } from './Toast';
import { TOAST_BOTTOM_OFFSET, useToastStore } from './toast-store';
import { useToastBottomOffset } from './use-toast-bottom-offset';

function BottomBar({ offset }: { offset: number }) {
  useToastBottomOffset(offset);
  return null;
}

function toastBottom(container: HTMLElement) {
  return (container.querySelector('[aria-hidden]') as HTMLElement).style.bottom;
}

describe('useToastBottomOffset', () => {
  beforeEach(() => {
    useToastStore.setState({ bottomOffset: TOAST_BOTTOM_OFFSET.default });
  });

  it('아래에 깔린 것이 없으면 토스트를 안전 영역 위 기본 여백에 둔다', () => {
    const { container } = render(<Toast />);

    expect(toastBottom(container)).toBe('calc(env(safe-area-inset-bottom) + 14px)');
  });

  it('하단 바가 있는 동안 토스트를 그 위로 올리고, 사라지면 기본 여백으로 돌린다', () => {
    const { container, rerender } = render(
      <>
        <Toast />
        <BottomBar offset={TOAST_BOTTOM_OFFSET.tabBar} />
      </>,
    );
    expect(toastBottom(container)).toBe('calc(env(safe-area-inset-bottom) + 110px)');

    rerender(<Toast />);
    expect(toastBottom(container)).toBe('calc(env(safe-area-inset-bottom) + 14px)');
  });

  it('하단 바가 바뀌면 새 하단 바의 여백을 따른다', () => {
    const { container, rerender } = render(
      <>
        <Toast />
        <BottomBar key="tab" offset={TOAST_BOTTOM_OFFSET.tabBar} />
      </>,
    );

    rerender(
      <>
        <Toast />
        <BottomBar key="cta" offset={TOAST_BOTTOM_OFFSET.bottomCta} />
      </>,
    );

    expect(toastBottom(container)).toBe('calc(env(safe-area-inset-bottom) + 68px)');
  });
});
