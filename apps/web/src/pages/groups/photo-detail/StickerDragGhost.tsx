import { createPortal } from 'react-dom';

import type { PhotoSticker } from './group-photo';
import type { PhotoPoint } from './sticker-placement';

interface StickerDragGhostProps {
  sticker: PhotoSticker;
  point: PhotoPoint;
  /** 휴지통 근처라 휴지통 가운데로 끌려간 상태. 손가락 대신 `point`(휴지통 가운데)로 미끄러져 갑니다. */
  isSnapped: boolean;
  /** 휴지통에 놓았으면 0.28초 동안 휴지통 가운데로 줄며 빨려 들어갑니다. */
  isRemoving: boolean;
}

/**
 * @description 끌고 있는 내 이모티콘 (ROM-04c)
 *
 * @remarks
 * 사진에 붙어 있던 크기(34px)와 각도 그대로 손가락을 따라오고, 짙은 그림자를 답니다. 이모티콘 줄과 휴지통보다 위에 그립니다.
 * 휴지통 근처에 오면 자석처럼 0.18초 동안 휴지통 가운데로 끌려가 조금 작아지고, 놓으면 돌면서 줄어 사라집니다.
 */
export function StickerDragGhost({ sticker, point, isSnapped, isRemoving }: StickerDragGhostProps) {
  // 손가락을 따라갈 때는 바로, 휴지통으로 끌려갈 때만 미끄러지듯 움직인다
  const property = isSnapped
    ? 'transition-[left,top,scale,rotate,opacity]'
    : 'transition-[scale,opacity]';
  const timing = isRemoving ? 'duration-280 ease-in' : 'duration-180 ease-out';
  const size = isRemoving ? 'scale-10 opacity-0' : isSnapped ? 'scale-85' : '';
  const turn = (sticker.rotation ?? 0) + (isRemoving ? 180 : 0);

  return createPortal(
    <span
      aria-hidden
      style={{ left: point.x, top: point.y, rotate: `${turn}deg` }}
      className={`pointer-events-none fixed z-70 -translate-1/2 text-[34px] leading-[34px] drop-shadow-[0_12px_32px_#10346624] ${property} ${timing} ${size}`}
    >
      {sticker.emoji}
    </span>,
    document.body,
  );
}
