import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

import type { PhotoPoint } from './sticker-placement';

/** 끌고 있는 이모티콘과 손가락의 화면 좌표 */
export interface EmojiDrag {
  emoji: string;
  point: PhotoPoint;
}

interface PointerMove {
  /** 누른 자리에서 움직인 거리 */
  offset: PhotoPoint;
  /** 누른 뒤 지난 시간(ms) */
  elapsed: number;
  pointerType: string;
}

/** 이 움직임에서 끌기를 시작할지 정합니다. 한 번 `true`가 되면 손을 뗄 때까지 끌기입니다. */
export type CanStartDrag = (move: PointerMove) => boolean;

interface EmojiDragOptions {
  /** 끌기가 시작될 때 한 번 */
  onPick?: (emoji: string) => void;
  /** 끄는 동안 손가락이 움직일 때마다 */
  onMove?: (point: PhotoPoint) => void;
  /** 끌다가 손을 뗐을 때. 손 뗀 화면 좌표를 넘깁니다. */
  onDrop: (emoji: string, point: PhotoPoint) => void;
}

/**
 * @description 이모티콘 칸을 끌어 사진에 놓는 동작입니다. 이모티콘 줄(ROM-04b)과 더보기 시트(ROM-04e1)가 함께 씁니다.
 *
 * @remarks
 * 칸의 `onPointerDown`에서 `startDrag`를 부르고, `onClick`에서 `consumeClick`이 `true`면 탭으로 치지 않습니다.
 * 끌다가 같은 칸에 도로 놓으면 따라오는 click을 무시합니다. 사진 위에 놓으면 click이 칸으로 오지 않으므로, 표시는 다음에 누를 때 끕니다.
 */
export function useEmojiDrag({ onPick, onMove, onDrop }: EmojiDragOptions) {
  const [drag, setDrag] = useState<EmojiDrag | null>(null);
  const isClickSuppressedRef = useRef(false);

  const startDrag = (
    emoji: string,
    event: ReactPointerEvent<HTMLElement>,
    canStart: CanStartDrag,
  ) => {
    isClickSuppressedRef.current = false;
    if (!event.isPrimary) return;
    const { pointerId, pointerType, timeStamp: startedAt } = event;
    const start = { x: event.clientX, y: event.clientY };
    let isDragging = false;

    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const point = { x: e.clientX, y: e.clientY };
      if (!isDragging) {
        const offset = { x: point.x - start.x, y: point.y - start.y };
        isDragging = canStart({ offset, elapsed: e.timeStamp - startedAt, pointerType });
        if (isDragging) onPick?.(emoji);
      }
      if (!isDragging) return;
      setDrag({ emoji, point });
      onMove?.(point);
    };
    const end = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      setDrag(null);
      if (!isDragging || e.type === 'pointercancel') return;
      isClickSuppressedRef.current = true;
      onDrop(emoji, { x: e.clientX, y: e.clientY });
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  /** 끌기 뒤에 따라온 click이면 `true`를 돌려주고 표시를 끕니다. */
  const consumeClick = () => {
    const isSuppressed = isClickSuppressedRef.current;
    isClickSuppressedRef.current = false;
    return isSuppressed;
  };

  return { drag, startDrag, consumeClick };
}
