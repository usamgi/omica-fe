import type { CalendarMonth, CalendarPhotos } from '@/pages/profile/profile-types';
import { ChevronLeftIcon, ChevronRightIcon } from '@/shared/icons';

import { CalendarDay } from './CalendarDay';
import { getCalendarCells } from './calendar-cells';
import { monthsBetween, toCalendarMonth, VIEWABLE_PAST_MONTHS } from './calendar-month';

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

interface PhotoCalendarProps {
  /** 보여 줄 달 */
  shownMonth: CalendarMonth;
  /** 그 달의 사진. 읽는 중이거나 읽지 못했으면 `undefined`이고 날짜만 보입니다. */
  photos: CalendarPhotos | undefined;
  /** 오늘 칸 표시와, 볼 수 있는 달 범위(이번 달부터 11달 전까지)를 정하는 데 씁니다. */
  today: Date;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onOpenDay: (day: number) => void;
}

/** 내가 올린 사진을 날짜 칸에 모아 보여 주는 월별 달력입니다. */
export function PhotoCalendar({
  shownMonth,
  photos,
  today,
  onPrevMonth,
  onNextMonth,
  onOpenDay,
}: PhotoCalendarProps) {
  const { year, month } = shownMonth;
  const monthsAgo = monthsBetween(shownMonth, toCalendarMonth(today));
  const isThisMonth = monthsAgo === 0;
  const isOldestMonth = monthsAgo >= VIEWABLE_PAST_MONTHS;
  const monthLabel = `${year}. ${String(month).padStart(2, '0')}`;

  return (
    <section
      aria-label="사진 달력"
      aria-busy={!photos}
      className="flex flex-col gap-4 rounded-3xl border border-grey-100 bg-white px-5 py-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="이전 달"
            onClick={onPrevMonth}
            disabled={isOldestMonth}
            className="text-grey-900 disabled:text-grey-300"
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
        {photos ? (
          <p className="text-body-s-medium text-salmon-600">
            {isThisMonth ? '이번 달' : `${month}월`} {photos.photoCount}장
          </p>
        ) : null}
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
              photo={photos?.photosByDay[day]}
              isToday={isThisMonth && today.getDate() === day}
              onOpen={() => onOpenDay(day)}
            />
          ),
        )}
      </div>
    </section>
  );
}
