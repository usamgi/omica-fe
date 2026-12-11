import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

import type { PhotoSticker } from './group-photo';
import type { PhotoPoint } from './sticker-placement';

/** 이만큼(ms) 누르고 있으면 꾹 누름입니다 (ROM-04o). */
const LONG_PRESS_DELAY = 420;

/** 누른 뒤 이 거리(px)보다 많이 움직이면 꾹 누름을 취소하고, 내 이모티콘이면 끌기를 시작합니다. */
const MOVE_TOLERANCE = 6;

/** 말풍선이 사라지는 시간(ms). 다 사라진 뒤에 누른 이모티콘을 내려놓습니다. */
const BUBBLE_EXIT = 160;

/** 꾹 누른 이모티콘과 그 가운데의 화면 좌표 */
export interface StickerPress {
  photoId: string;
  sticker: PhotoSticker;
  center: PhotoPoint;
}

/** 끌고 있는 내 이모티콘과 손가락의 화면 좌표 */
export interface StickerDrag {
  photoId: string;
  sticker: PhotoSticker;
  point: PhotoPoint;
}

interface StickerPressOptions {
  /** 끄는 동안 손가락이 움직일 때마다 */
  onDragMove: (point: PhotoPoint) => void;
  /** 끌다가 손을 뗐을 때. 손 뗀 화면 좌표를 넘깁니다. */
  onDrop: (drag: StickerDrag) => void;
}

/**
 * @description 사진 위 이모티콘을 꾹 누르거나 끄는 동작입니다 (ROM-04o, 04o1, 04c).
 *
 * @remarks
 * 0.42초 누르면 붙인 사람 말풍선을 띄우고, 손을 떼면 0.16초 동안 사라집니다.
 * 6px 넘게 움직이면 꾹 누름을 취소합니다. 내 이모티콘이면 그대로 끌기를 시작하고, 남의 이모티콘이면 사진 넘기기에 맡깁니다.
 * 내 이모티콘은 누르는 순간 사진 넘기기로 이벤트를 보내지 않습니다.
 */
export function useStickerPress({ onDragMove, onDrop }: StickerPressOptions) {
  const [press, setPress] = useState<StickerPress | null>(null);
  const [isPressShown, setIsPressShown] = useState(false);
  const [drag, setDrag] = useState<StickerDrag | null>(null);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const cleanupRef = useRef<() => void>(undefined);
  useEffect(
    () => () => {
      clearTimeout(exitTimerRef.current);
      cleanupRef.current?.();
    },
    [],
  );

  const showPress = (next: StickerPress) => {
    clearTimeout(exitTimerRef.current);
    setPress(next);
    setIsPressShown(true);
  };

  const hidePress = () => {
    setIsPressShown(false);
    clearTimeout(exitTimerRef.current);
    exitTimerRef.current = setTimeout(() => setPress(null), BUBBLE_EXIT);
  };

  const startPress = (
    photoId: string,
    sticker: PhotoSticker,
    event: ReactPointerEvent<HTMLElement>,
  ) => {
    if (!event.isPrimary) return;
    // 내 이모티콘을 끄는 동안 사진이 넘어가지 않게 한다
    if (sticker.isMine) event.stopPropagation();
    cleanupRef.current?.();

    const { pointerId } = event;
    const start = { x: event.clientX, y: event.clientY };
    const rect = event.currentTarget.getBoundingClientRect();
    const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    let isPressed = false;
    let isDragging = false;
    const pressTimer = setTimeout(() => {
      isPressed = true;
      showPress({ photoId, sticker, center });
    }, LONG_PRESS_DELAY);

    const cleanup = () => {
      clearTimeout(pressTimer);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      cleanupRef.current = undefined;
    };
    const release = () => {
      cleanup();
      if (isPressed) hidePress();
    };

    function move(e: PointerEvent) {
      if (e.pointerId !== pointerId) return;
      const point = { x: e.clientX, y: e.clientY };
      if (!isDragging) {
        if (Math.hypot(point.x - start.x, point.y - start.y) <= MOVE_TOLERANCE) return;
        clearTimeout(pressTimer);
        if (isPressed) {
          isPressed = false;
          hidePress();
        }
        if (!sticker.isMine) {
          release();
          return;
        }
        isDragging = true;
      }
      setDrag({ photoId, sticker, point });
      onDragMove(point);
    }
    function end(e: PointerEvent) {
      if (e.pointerId !== pointerId) return;
      release();
      if (!isDragging) return;
      setDrag(null);
      if (e.type === 'pointercancel') return;
      onDrop({ photoId, sticker, point: { x: e.clientX, y: e.clientY } });
    }

    cleanupRef.current = cleanup;
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  return { press, isPressShown, drag, startPress };
}
