import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { TabBar } from './TabBar';

describe('TabBar', () => {
  it('홈, 촬영하기, 그룹 가운데 선택된 탭만 현재 페이지로 알린다', () => {
    render(<TabBar active="camera" onSelect={vi.fn()} />);

    expect(screen.getByRole('button', { name: '촬영하기' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('button', { name: '홈' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('button', { name: '그룹' })).not.toHaveAttribute('aria-current');
    expect(screen.getAllByRole('button')).toHaveLength(3);
  });

  it('탭을 누르면 그 탭으로 onSelect가 불린다', async () => {
    const onSelect = vi.fn();
    render(<TabBar active="home" onSelect={onSelect} />);

    await userEvent.click(screen.getByRole('button', { name: '그룹' }));

    expect(onSelect).toHaveBeenCalledWith('groups');
  });
});
