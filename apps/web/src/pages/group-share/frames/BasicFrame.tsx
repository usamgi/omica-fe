import { formatOurDate, nameChipSide, type ShareFrameProps } from '@/pages/group-share/share-card';

import { FrameFooter } from './FrameFooter';
import { FrameHeader } from './FrameHeader';
import { FramePhoto } from './FramePhoto';

/** 사진 네 장이 모이면 크게 둥근 모서리가 바깥을 돌아가며 놓입니다. 다섯 장째부터 되풀이합니다. */
const CORNERS = [
  'rounded-br-[3rem]',
  'rounded-bl-[3rem]',
  'rounded-tr-[3rem]',
  'rounded-tl-[3rem]',
];

/** 흰 바탕의 기본 공유 프레임입니다. */
export function BasicFrame({ groupName, word, date, photos }: ShareFrameProps) {
  return (
    <div className="flex flex-col gap-6 bg-white px-5">
      <div className="flex flex-col gap-4">
        <FrameHeader groupName={groupName} word={word} dateText={formatOurDate(date)} tone="dark" />
        <ul className={`grid gap-2.5 ${photos.length > 1 ? 'grid-cols-2' : ''}`}>
          {photos.map((photo, index) => (
            <li key={photo.id}>
              <FramePhoto
                photo={photo}
                chipSide={nameChipSide(index)}
                className={`aspect-3/4 rounded-3xl ${CORNERS[index % CORNERS.length]}`}
              />
            </li>
          ))}
        </ul>
      </div>
      <FrameFooter logo="color" />
    </div>
  );
}
