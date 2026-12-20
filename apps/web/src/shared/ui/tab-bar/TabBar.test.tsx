import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { TabBar } from './TabBar';

describe('TabBar', () => {
  it('선택된 탭만 현재 페이지로 알린다', () => {
    render(<TabBar active="camera" onSelect={vi.fn()} />);

    expect(screen.getByRole('button', { name: '촬영하기' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('button', { name: '홈' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('button', { name: '그룹' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('button', { name: '커뮤니티' })).not.toHaveAttribute('aria-current');
  });

  it('탭을 누르면 그 탭으로 onSelect가 불린다', async () => {
    const onSelect = vi.fn();
    render(<TabBar active="home" onSelect={onSelect} />);

    await userEvent.click(screen.getByRole('button', { name: '그룹' }));

    expect(onSelect).toHaveBeenCalledWith('groups');
  });

  it('커뮤니티 탭을 누르면 커뮤니티로 onSelect가 불린다', async () => {
    const onSelect = vi.fn();
    render(<TabBar active="home" onSelect={onSelect} />);

    await userEvent.click(screen.getByRole('button', { name: '커뮤니티' }));

    expect(onSelect).toHaveBeenCalledWith('community');
  });
});
