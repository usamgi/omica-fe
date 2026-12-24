import snowmanSky from '@/pages/group-share/assets/snowman-sky.svg';
import winterBottom from '@/pages/group-share/assets/winter-bottom.webp';
import winterTop from '@/pages/group-share/assets/winter-top.webp';
import {
  formatWeekdayDate,
  nameChipSide,
  type ShareFrameProps,
} from '@/pages/group-share/share-card';

import { FrameFooter } from './FrameFooter';
import { FrameHeader } from './FrameHeader';
import { FramePhoto } from './FramePhoto';

/** 눈밭과 눈사람 그림의 공유 프레임입니다. */
export function SnowmanFrame({ groupName, word, date, photos }: ShareFrameProps) {
  return (
    <div className="relative flex flex-col gap-[9.95rem] overflow-hidden px-5">
      <img src={snowmanSky} alt="" className="absolute inset-0 size-full" />
      <img src={winterTop} alt="" className="absolute inset-x-0 top-0 w-full" />
      <img src={winterBottom} alt="" className="absolute inset-x-0 bottom-0 w-full" />
      <div className="flex flex-col gap-4">
        <FrameHeader
          groupName={groupName}
          word={word}
          dateText={formatWeekdayDate(date)}
          tone="light"
        />
        <ul className={`relative grid gap-2.5 ${photos.length > 1 ? 'grid-cols-2' : ''}`}>
          {photos.map((photo, index) => (
            <li key={photo.id}>
              <FramePhoto
                photo={photo}
                chipSide={nameChipSide(index)}
                className="aspect-3/4 rounded-[0.72rem]"
              />
            </li>
          ))}
        </ul>
      </div>
      <FrameFooter logo="color" />
    </div>
  );
}
