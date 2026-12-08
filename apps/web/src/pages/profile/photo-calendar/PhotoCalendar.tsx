import type { PhotoCalendarMonth } from '@/pages/profile/profile-types';
import { ChevronLeftIcon, ChevronRightIcon } from '@/shared/icons';

import { CalendarDay } from './CalendarDay';
import { getCalendarCells } from './calendar-cells';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

interface PhotoCalendarProps {
  calendar: PhotoCalendarMonth;
  /** 오늘 칸 표시와, 이번 달이면 다음 달 버튼을 막는 데 씁니다. */
  today: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onOpenDay: (day: number) => void;
}

/** 내가 올린 사진을 날짜 칸에 모아 보여 주는 월별 달력입니다. */
export function PhotoCalendar({
  calendar,
  today,
  onPrevMonth,
  onNextMonth,
  onOpenDay,
}: PhotoCalendarProps) {
  const { year, month, photoCount, photosByDay } = calendar;
  const isThisMonth = today.getFullYear() === year && today.getMonth() + 1 === month;
  const monthLabel = `${year}. ${String(month).padStart(2, '0')}`;

  return (
    <section
      aria-label="사진 달력"
      className="flex flex-col gap-4 rounded-3xl border border-grey-100 bg-white px-5 py-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="이전 달"
            onClick={onPrevMonth}
            className="text-grey-900"
          >
            <ChevronLeftIcon className="size-6" />
          </button>
          <h2 className="text-title-month text-grey-900">{monthLabel}</h2>
          <button
            type="button"
            aria-label="다음 달"
            onClick={onNextMonth}
            disabled={isThisMonth}
            className="text-grey-900 disabled:text-grey-300"
          >
            <ChevronRightIcon className="size-6" />
          </button>
        </div>
        <p className="text-body-s-medium text-salmon-600">이번 달 {photoCount}장</p>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {WEEKDAYS.map((weekday) => (
          <span
            key={weekday}
            aria-hidden
            className="text-center text-caption-m-medium text-grey-400"
          >
            {weekday}
          </span>
        ))}
        {getCalendarCells(year, month).map((day, index) =>
          day === null ? (
            <span key={`blank-${index}`} aria-hidden />
          ) : (
            <CalendarDay
              key={day}
              day={day}
              label={`${month}월 ${day}일`}
              photo={photosByDay[day]}
              isToday={isThisMonth && today.getDate() === day}
              onOpen={() => onOpenDay(day)}
            />
          ),
        )}
      </div>
    </section>
  );
}
