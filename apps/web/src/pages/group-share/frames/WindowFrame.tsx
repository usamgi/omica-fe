import fogHeart from '@/pages/group-share/assets/window-fog-heart.webp';
import fogSmile from '@/pages/group-share/assets/window-fog-smile.webp';
import windowFrame from '@/pages/group-share/assets/window-frame.webp';
import largeFogHeart from '@/pages/group-share/assets/window-large-fog-heart.webp';
import largeFrame from '@/pages/group-share/assets/window-large-frame.webp';
import largeSnow from '@/pages/group-share/assets/window-large-snow.webp';
import windowLights from '@/pages/group-share/assets/window-lights.webp';
import windowShade from '@/pages/group-share/assets/window-shade.svg';
import snow1 from '@/pages/group-share/assets/window-snow-1.webp';
import snow2 from '@/pages/group-share/assets/window-snow-2.webp';
import snow3 from '@/pages/group-share/assets/window-snow-3.webp';
import snow4 from '@/pages/group-share/assets/window-snow-4.webp';
import windowWall from '@/pages/group-share/assets/window-wall.webp';
import {
  formatWeekdayDate,
  nameChipSide,
  windowDoodle,
  type ShareFrameProps,
  type SharePhoto,
} from '@/pages/group-share/share-card';

import { FrameFooter } from './FrameFooter';
import { FrameHeader } from './FrameHeader';
import { FramePhoto } from './FramePhoto';

const SNOWS = [snow1, snow2, snow3, snow4];

const SMALL_WINDOW = {
  cell: 'h-56',
  photo: 'h-[10.6875rem]',
  frame: windowFrame,
  fogs: { heart: fogHeart, smile: fogSmile },
};
const LARGE_WINDOW = {
  cell: 'h-[26.985rem]',
  photo: 'h-[23.67rem]',
  frame: largeFrame,
  fogs: { heart: largeFogHeart, smile: fogSmile },
};

/** 창틀과 눈 그림은 처마와 그림자가 삐져나와 칸보다 사방 6px씩 큽니다. */
const OVERFLOWING_DECO =
  'absolute -top-1.5 -left-1.5 h-[calc(100%+0.75rem)] w-[calc(100%+0.75rem)] max-w-none';

interface PhotoWindowProps {
  photo: SharePhoto;
  index: number;
  count: number;
}

/** 창문 한 칸입니다. 창틀, 사진, 김, 눈 순서로 겹칩니다. */
function PhotoWindow({ photo, index, count }: PhotoWindowProps) {
  const isSingle = count === 1;
  const styles = isSingle ? LARGE_WINDOW : SMALL_WINDOW;
  const doodle = windowDoodle(index, count);

  return (
    <li className={`relative px-1.75 pt-6.5 ${styles.cell}`}>
      <img src={styles.frame} alt="" className={OVERFLOWING_DECO} />
      <div className="relative">
        <FramePhoto
          photo={photo}
          chipSide={nameChipSide(index)}
          chipBottom="bottom-[0.8125rem]"
          className={styles.photo}
        />
        {doodle ? (
          <img src={styles.fogs[doodle]} alt="" className="absolute inset-0 size-full" />
        ) : null}
      </div>
      <img
        src={isSingle ? largeSnow : SNOWS[index % SNOWS.length]}
        alt=""
        className={OVERFLOWING_DECO}
      />
    </li>
  );
}

/** 벽돌 벽에 난 눈 쌓인 창문 그림의 공유 프레임입니다. 벽 그림은 10명 높이까지 있어 넘치는 만큼 잘립니다. */
export function WindowFrame({ groupName, word, date, photos }: ShareFrameProps) {
  return (
    <div className="relative flex flex-col gap-4 overflow-hidden px-5">
      <img src={windowWall} alt="" className="absolute inset-x-0 top-0 w-full" />
      <img src={windowShade} alt="" className="absolute inset-0 size-full" />
      <img src={windowLights} alt="" className="absolute inset-x-0 top-0 w-full" />
      <div className="flex flex-col gap-3">
        <FrameHeader
          groupName={groupName}
          word={word}
          dateText={formatWeekdayDate(date)}
          tone="light"
        />
        <ul
          className={`relative grid gap-x-3.5 gap-y-1.5 ${photos.length > 1 ? 'grid-cols-2' : ''}`}
        >
          {photos.map((photo, index) => (
            <PhotoWindow key={photo.id} photo={photo} index={index} count={photos.length} />
          ))}
        </ul>
      </div>
      <FrameFooter logo="white" />
    </div>
  );
}
