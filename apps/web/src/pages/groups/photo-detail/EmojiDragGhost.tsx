import { createPortal } from 'react-dom';

import type { EmojiDrag } from './use-emoji-drag';

/**
 * @description 끌고 있는 이모티콘. 40px를 115%로 키워 그림자를 달고 손가락을 따라옵니다 (ROM-04b, 04e1).
 *
 * @remarks 화면 전환 움직임의 `translate`가 `fixed`의 기준을 바꾸지 않게 `body`에 그립니다.
 */
export function EmojiDragGhost({ drag }: { drag: EmojiDrag | null }) {
  if (!drag) return null;
  return createPortal(
    <span
      aria-hidden
      style={{ left: drag.point.x, top: drag.point.y }}
      className="pointer-events-none fixed z-70 -translate-1/2 scale-115 text-[40px] leading-none drop-shadow-[0_6px_10px_rgb(0_0_0/0.35)]"
    >
      {drag.emoji}
    </span>,
    document.body,
  );
}
