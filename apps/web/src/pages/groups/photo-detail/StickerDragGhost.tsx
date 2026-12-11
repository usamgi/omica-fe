import { createPortal } from 'react-dom';

import type { PhotoSticker } from './group-photo';
import type { PhotoPoint } from './sticker-placement';

interface StickerDragGhostProps {
  sticker: PhotoSticker;
  point: PhotoPoint;
  /** 휴지통에 놓았으면 0.28초 동안 10% 크기로 줄며 사라집니다. */
  isRemoving: boolean;
}

/**
 * @description 끌고 있는 내 이모티콘 (ROM-04c)
 *
 * @remarks 사진에 붙어 있던 크기(34px)와 각도 그대로 손가락을 따라오고, 짙은 그림자를 답니다. 이모티콘 줄과 휴지통보다 위에 그립니다.
 */
export function StickerDragGhost({ sticker, point, isRemoving }: StickerDragGhostProps) {
  return createPortal(
    <span
      aria-hidden
      style={{ left: point.x, top: point.y, rotate: `${sticker.rotation ?? 0}deg` }}
      className={`pointer-events-none fixed z-70 -translate-1/2 text-[34px] leading-[34px] drop-shadow-[0_12px_32px_#10346624] transition-[scale,opacity] duration-280 ease-in ${
        isRemoving ? 'scale-10 opacity-0' : ''
      }`}
    >
      {sticker.emoji}
    </span>,
    document.body,
  );
}
