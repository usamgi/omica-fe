import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ProfileMenu } from './ProfileMenu';

describe('ProfileMenu', () => {
  it('메뉴를 누르면 누른 항목으로 onSelect가 불린다', async () => {
    const onSelect = vi.fn();
    render(<ProfileMenu onSelect={onSelect} />);

    await userEvent.click(screen.getByRole('button', { name: '개인정보처리방침' }));
    await userEvent.click(screen.getByRole('button', { name: '피드백 보내기' }));

    expect(onSelect.mock.calls).toEqual([['개인정보처리방침'], ['피드백 보내기']]);
  });
});
