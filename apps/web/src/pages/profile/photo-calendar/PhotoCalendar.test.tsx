import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { CalendarPhotos } from '@/pages/profile/profile-types';

import { PhotoCalendar } from './PhotoCalendar';

const NOVEMBER = { year: 2026, month: 11 };

const NOVEMBER_PHOTOS: CalendarPhotos = {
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
        shownMonth={NOVEMBER}
        photos={NOVEMBER_PHOTOS}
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
        shownMonth={NOVEMBER}
        photos={NOVEMBER_PHOTOS}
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
        shownMonth={NOVEMBER}
        photos={NOVEMBER_PHOTOS}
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
        shownMonth={NOVEMBER}
        photos={NOVEMBER_PHOTOS}
        today={new Date(2026, 11, 8)}
        onPrevMonth={vi.fn()}
        onNextMonth={onNextMonth}
        onOpenDay={vi.fn()}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: '다음 달' }));

    expect(onNextMonth).toHaveBeenCalledTimes(1);
  });

  it('11달 전 달이면 이전 달 버튼이 막혀 있다', () => {
    render(
      <PhotoCalendar
        shownMonth={{ year: 2025, month: 12 }}
        photos={NOVEMBER_PHOTOS}
        today={new Date(2026, 10, 22)}
        onPrevMonth={vi.fn()}
        onNextMonth={vi.fn()}
        onOpenDay={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: '이전 달' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '다음 달' })).toBeEnabled();
  });

  it('지난달을 보고 있으면 장 수 앞에 이번 달 대신 그 달을 쓴다', () => {
    render(
      <PhotoCalendar
        shownMonth={NOVEMBER}
        photos={NOVEMBER_PHOTOS}
        today={new Date(2026, 11, 8)}
        onPrevMonth={vi.fn()}
        onNextMonth={vi.fn()}
        onOpenDay={vi.fn()}
      />,
    );

    expect(screen.getByText('11월 3장')).toBeInTheDocument();
  });

  it('사진을 읽는 중이면 날짜만 보이고 이번 달 장 수는 없다', () => {
    render(
      <PhotoCalendar
        shownMonth={NOVEMBER}
        photos={undefined}
        today={new Date(2026, 10, 22)}
        onPrevMonth={vi.fn()}
        onNextMonth={vi.fn()}
        onOpenDay={vi.fn()}
      />,
    );

    expect(screen.getByRole('region', { name: '사진 달력' })).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByText(/이번 달 \d+장/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /사진 \d+장 보기/ })).not.toBeInTheDocument();
  });
});
