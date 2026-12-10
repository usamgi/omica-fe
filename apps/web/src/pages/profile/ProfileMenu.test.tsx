import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ProfileMenu } from './ProfileMenu';

describe('ProfileMenu', () => {
  it('메뉴를 누르면 누른 항목으로 onSelect가 불린다', async () => {
    const onSelect = vi.fn();
    render(<ProfileMenu onSelect={onSelect} />);

    await userEvent.click(screen.getByRole('button', { name: '설정' }));
    await userEvent.click(screen.getByRole('button', { name: '피드백 보내기' }));

    expect(onSelect.mock.calls).toEqual([['설정'], ['피드백 보내기']]);
  });

  it('이용약관과 개인정보처리방침은 설정으로 옮겨 프로필 메뉴에 없다', () => {
    render(<ProfileMenu onSelect={vi.fn()} />);

    expect(screen.queryByRole('button', { name: '이용약관' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '개인정보처리방침' })).not.toBeInTheDocument();
  });
});
