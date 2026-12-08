import type { DayPhoto } from '@/pages/profile/profile-types';

interface CalendarDayProps {
  day: number;
  /** 화면 낭독기가 읽는 날짜. 예: `11월 10일` */
  label: string;
  photo?: DayPhoto;
  isToday: boolean;
  onOpen: () => void;
}

/** 사진 달력의 날짜 한 칸입니다. 사진을 올린 날은 사진을, 안 올린 날은 숫자만 보여 줍니다. */
export function CalendarDay({ day, label, photo, isToday, onOpen }: CalendarDayProps) {
  if (!photo) {
    return isToday ? (
      <span className="flex aspect-square items-center justify-center rounded-lg border-2 border-salmon-600 bg-white text-label-section text-salmon-600">
        {day}
        <span className="sr-only">일, 오늘</span>
      </span>
    ) : (
      <span className="flex aspect-square items-center justify-center text-caption-m-regular text-grey-300">
        {day}
      </span>
    );
  }

  const hasMany = photo.count > 1;

  return (
    <button
      type="button"
      aria-label={`${label} 사진 ${photo.count}장 보기`}
      onClick={onOpen}
      className="relative flex aspect-square items-end justify-end p-1"
    >
      {hasMany ? (
        <span className="absolute inset-0 translate-x-0.75 -translate-y-0.75 rounded-lg border border-white bg-salmon-600" />
      ) : null}
      <img
        src={photo.thumbnailUrl}
        alt=""
        className={`absolute inset-0 size-full rounded-lg object-cover ${hasMany ? 'border border-white' : ''}`}
      />
      <span className="relative text-caption-m-semibold text-white">{day}</span>
    </button>
  );
}
