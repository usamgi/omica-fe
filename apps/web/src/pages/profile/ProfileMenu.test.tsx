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

  it('새 공지가 있으면 공지사항에만 새 공지 표시를 붙인다', () => {
    render(<ProfileMenu onSelect={vi.fn()} hasUnreadNotice />);

    expect(screen.getByRole('button', { name: '공지사항, 새 공지 있음' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '설정' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '피드백 보내기' })).toBeInTheDocument();
  });

  it('새 공지가 없으면 공지사항에 새 공지 표시가 없다', () => {
    render(<ProfileMenu onSelect={vi.fn()} hasUnreadNotice={false} />);

    expect(screen.getByRole('button', { name: '공지사항' })).toBeInTheDocument();
  });

  it('이용약관과 개인정보처리방침은 설정으로 옮겨 프로필 메뉴에 없다', () => {
    render(<ProfileMenu onSelect={vi.fn()} />);

    expect(screen.queryByRole('button', { name: '이용약관' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '개인정보처리방침' })).not.toBeInTheDocument();
  });
});
