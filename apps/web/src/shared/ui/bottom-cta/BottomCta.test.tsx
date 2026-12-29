import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { TOAST_BOTTOM_OFFSET, useToastStore } from '@/shared/ui/toast/toast-store';

import { BottomCta } from './BottomCta';

describe('BottomCta', () => {
  it('보조 링크를 넘기면 버튼 아래에 생기고, 누르면 그 동작이 불린다', async () => {
    const onClick = vi.fn();
    const onSecondaryClick = vi.fn();
    render(
      <BottomCta
        label="탈퇴하기"
        onClick={onClick}
        secondaryAction={{ label: '더 써 볼게요', onClick: onSecondaryClick }}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: '더 써 볼게요' }));

    expect(onSecondaryClick).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('보조 링크가 있으면 토스트를 링크 위로, 없으면 버튼 위로 올린다', () => {
    const { unmount } = render(
      <BottomCta
        label="탈퇴하기"
        onClick={vi.fn()}
        secondaryAction={{ label: '더 써 볼게요', onClick: vi.fn() }}
      />,
    );
    expect(useToastStore.getState().bottomOffset).toBe(TOAST_BOTTOM_OFFSET.bottomCtaWithLink);
    unmount();

    render(<BottomCta label="동의" onClick={vi.fn()} />);
    expect(useToastStore.getState().bottomOffset).toBe(TOAST_BOTTOM_OFFSET.bottomCta);
  });

  it('disabled면 눌러도 onClick이 불리지 않는다', async () => {
    const onClick = vi.fn();
    render(<BottomCta label="탈퇴하기" onClick={onClick} disabled />);

    await userEvent.click(screen.getByRole('button', { name: '탈퇴하기' }));

    expect(onClick).not.toHaveBeenCalled();
  });

  it('isLoading이면 이름은 그대로이고 눌러도 onClick이 불리지 않는다', async () => {
    const onClick = vi.fn();
    render(<BottomCta label="다음" onClick={onClick} isLoading />);
    const button = screen.getByRole('button', { name: '다음' });

    await userEvent.click(button);

    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(onClick).not.toHaveBeenCalled();
  });
});
