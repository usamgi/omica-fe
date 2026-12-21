import type { Ref } from 'react';

import type { PhotoSlot } from '@/pages/groups/mission-day';
import { OmicaLogoIcon } from '@/shared/icons';

import { formatShareDate, shareGridColumns } from './share-card';

type ShareSlot = Exclude<PhotoSlot, { kind: 'shoot' }>;

interface ShareCardProps {
  groupName: string;
  word: string;
  /** `YYYY-MM-DD` */
  date: string;
  slots: ShareSlot[];
  /** 이미지로 만들 카드 요소 */
  ref?: Ref<HTMLDivElement>;
}

const GRID_COLUMNS = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' } as const;

/**
 * @description 공유 이미지가 되는 카드 (ROM-03 Share Card). 그룹 이름, 단어와 날짜, 사진 칸, Omica 로고가 있습니다.
 *
 * @remarks 사진 칸은 그룹 상세 칸을 줄인 모양입니다. 칸 수에 따라 칸 크기가 바뀌므로 칸 안의 크기는 칸 너비 비율(cqw)로 정합니다.
 */
export function ShareCard({ groupName, word, date, slots, ref }: ShareCardProps) {
  return (
    <div
      ref={ref}
      className="flex h-140 w-84.5 flex-col gap-3 overflow-hidden rounded-[2.5rem] bg-white px-5 pt-5.5 pb-5.5 shadow-600"
    >
      <div className="flex flex-col gap-1">
        <p className="text-caption-m-semibold text-grey-500">{groupName}</p>
        <div className="flex flex-col gap-1 pl-0.5">
          <h2 className="text-display-word text-grey-900">{word}</h2>
          <p className="text-caption-m-semibold text-grey-500">{formatShareDate(date)}</p>
        </div>
      </div>
      <ul
        className={`grid flex-1 content-start gap-2.5 px-4 ${GRID_COLUMNS[shareGridColumns(slots.length)]}`}
      >
        {slots.map((slot) => (
          <li key={slot.id} className="@container">
            {slot.kind === 'photo' ? (
              <SharePhoto name={slot.name} photo={slot.photo} isLocked={slot.isLocked} />
            ) : (
              <ShareWaiting name={slot.name} />
            )}
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between pr-3.25 pl-0.5">
        <OmicaLogoIcon className="h-auto w-23" title="Omica" wordmarkClassName="fill-grey-900" />
        <p className="text-caption-m-medium text-grey-500">우리들의 사진 기록</p>
      </div>
    </div>
  );
}

// 칸 크기 비율은 시안 2×2 칸(너비 128px)의 값을 너비로 나눈 것
const CELL = 'relative aspect-3/4 w-full overflow-hidden rounded-[13.56cqw]';

/** 칸 왼쪽 아래의 이름표. 그룹 상세 이름표를 줄인 모양입니다. */
function NameChip({ name }: { name: string }) {
  return (
    <span className="absolute bottom-[5.65cqw] left-[5.65cqw] rounded-full bg-white-opacity-900 px-[4.52cqw] py-[1.69cqw] text-[6.78cqw] leading-none font-semibold text-grey-900">
      {name}
    </span>
  );
}

/** 올린 사진 칸. 내가 그날 안 올렸으면 그룹 상세처럼 흐리게 가립니다. */
function SharePhoto({ name, photo, isLocked }: { name: string; photo: string; isLocked: boolean }) {
  return (
    <figure aria-label={isLocked ? `${name}의 가려진 사진` : `${name}의 사진`} className={CELL}>
      {isLocked ? (
        <>
          <img
            src={photo}
            alt=""
            className="absolute -inset-[13.56cqw] h-[160.45cqw] w-[127.12cqw] max-w-none object-cover blur-[5.65cqw]"
          />
          <span className="absolute inset-0 bg-white/12" />
        </>
      ) : (
        <img src={photo} alt="" className="size-full object-cover" />
      )}
      <NameChip name={name} />
    </figure>
  );
}

/** 아직 안 올린 친구 칸. 이름과 이니셜 아바타를 보여 줍니다. */
function ShareWaiting({ name }: { name: string }) {
  return (
    <div className={`${CELL} flex flex-col items-center justify-center gap-[6.78cqw] bg-grey-50`}>
      <span className="text-[7.91cqw] leading-none font-medium text-grey-500">{name}</span>
      <span
        aria-hidden
        className="flex size-[36.16cqw] items-center justify-center rounded-full border-[1.13cqw] border-white bg-salmon-200 text-[11.3cqw] leading-none font-extrabold text-salmon-600"
      >
        {name.charAt(0)}
      </span>
    </div>
  );
}
