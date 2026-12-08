import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { PhotoCalendarMonth } from '@/pages/profile/profile-types';

import { PhotoCalendar } from './PhotoCalendar';

const NOVEMBER: PhotoCalendarMonth = {
  year: 2026,
  month: 11,
  photoCount: 3,
  photosByDay: {
    3: { thumbnailUrl: 'day-3.jpg', count: 1 },
    10: { thumbnailUrl: 'day-10.jpg', count: 2 },
  },
};

describe('PhotoCalendar', () => {
  it('사진을 올린 날을 누르면 그 날짜로 onOpenDay가 불린다', async () => {
    const onOpenDay = vi.fn();
    render(
      <PhotoCalendar
        calendar={NOVEMBER}
        today={new Date(2026, 10, 22)}
        onPrevMonth={vi.fn()}
        onNextMonth={vi.fn()}
        onOpenDay={onOpenDay}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: '11월 10일 사진 2장 보기' }));

    expect(onOpenDay).toHaveBeenCalledWith(10);
  });

  it('사진을 올린 날만 누를 수 있다', () => {
    render(
      <PhotoCalendar
        calendar={NOVEMBER}
        today={new Date(2026, 10, 22)}
        onPrevMonth={vi.fn()}
        onNextMonth={vi.fn()}
        onOpenDay={vi.fn()}
      />,
    );

    const dayButtons = screen
      .getAllByRole('button')
      .filter((button) => button.textContent && /^\d+$/.test(button.textContent));
    expect(dayButtons.map((button) => button.textContent)).toEqual(['3', '10']);
  });

  it('이번 달이면 다음 달 버튼이 막혀 있고 이전 달 버튼은 누를 수 있다', async () => {
    const onPrevMonth = vi.fn();
    render(
      <PhotoCalendar
        calendar={NOVEMBER}
        today={new Date(2026, 10, 22)}
        onPrevMonth={onPrevMonth}
        onNextMonth={vi.fn()}
        onOpenDay={vi.fn()}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: '이전 달' }));

    expect(onPrevMonth).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: '다음 달' })).toBeDisabled();
  });

  it('지난달을 보고 있으면 다음 달 버튼을 누를 수 있다', async () => {
    const onNextMonth = vi.fn();
    render(
      <PhotoCalendar
        calendar={NOVEMBER}
        today={new Date(2026, 11, 8)}
        onPrevMonth={vi.fn()}
        onNextMonth={onNextMonth}
        onOpenDay={vi.fn()}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: '다음 달' }));

    expect(onNextMonth).toHaveBeenCalledTimes(1);
  });
});
