import { renderHook } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { useCloseOnEscape } from './use-close-on-escape';

describe('useCloseOnEscape', () => {
  it('열려 있을 때 Esc를 누르면 닫는다', async () => {
    const onClose = vi.fn();
    renderHook(() => useCloseOnEscape(true, onClose));

    await userEvent.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('닫혀 있으면 Esc를 눌러도 부르지 않는다', async () => {
    const onClose = vi.fn();
    renderHook(() => useCloseOnEscape(false, onClose));

    await userEvent.keyboard('{Escape}');

    expect(onClose).not.toHaveBeenCalled();
  });

  it('Esc가 아닌 키는 무시한다', async () => {
    const onClose = vi.fn();
    renderHook(() => useCloseOnEscape(true, onClose));

    await userEvent.keyboard('{Enter}');

    expect(onClose).not.toHaveBeenCalled();
  });
});
