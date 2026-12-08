import type { DayPhoto } from '@/pages/profile/profile-types';

interface CalendarDayProps {
  day: number;
  /** 화면 낭독기가 읽는 날짜. 예: `11월 10일` */
  label: string;
  photo?: DayPhoto;
  isToday: boolean;
  onOpen: () => void;
}

/** 사진 달력의 날짜 한 칸입니다. 사진을 올린 날, 오늘, 사진이 없는 날 중 맞는 모양을 고릅니다. */
export function CalendarDay({ day, label, photo, isToday, onOpen }: CalendarDayProps) {
  if (photo) return <PhotoDay day={day} label={label} photo={photo} onOpen={onOpen} />;
  if (isToday) return <TodayDay day={day} />;
  return <PlainDay day={day} />;
}

interface PhotoDayProps {
  day: number;
  label: string;
  photo: DayPhoto;
  onOpen: () => void;
}

/** 사진을 올린 날. 그날 사진을 보여 주고, 2장 이상이면 뒤에 카드를 겹칩니다. */
function PhotoDay({ day, label, photo, onOpen }: PhotoDayProps) {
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

/** 아직 사진을 올리지 않은 오늘. 피치 테두리로 표시합니다. */
function TodayDay({ day }: { day: number }) {
  return (
    <span className="flex aspect-square items-center justify-center rounded-lg border-2 border-salmon-600 bg-white text-label-section text-salmon-600">
      {day}
      <span className="sr-only">일, 오늘</span>
    </span>
  );
}

/** 사진을 올리지 않은 날. 숫자만 보여 줍니다. */
function PlainDay({ day }: { day: number }) {
  return (
    <span className="flex aspect-square items-center justify-center text-caption-m-regular text-grey-300">
      {day}
    </span>
  );
}
