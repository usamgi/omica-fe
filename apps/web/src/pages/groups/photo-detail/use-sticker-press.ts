import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';

import { LONG_PRESS_DELAY, LONG_PRESS_MOVE_TOLERANCE } from '@/shared/lib/long-press';

import type { PhotoSticker } from './group-photo';
import type { PhotoPoint } from './sticker-placement';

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
  /** 사진을 감싼 요소. 훑는 동안 여기서 시작한 터치로 화면이 스크롤되지 않게 막습니다. */
  areaRef: RefObject<HTMLElement | null>;
  /** 화면 좌표에 있는 이모티콘과 그 가운데를 찾습니다. 없으면 `null`입니다. */
  findSticker: (point: PhotoPoint) => Pick<StickerPress, 'sticker' | 'center'> | null;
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
 * 말풍선이 뜨기 전에 6px 넘게 움직이면 꾹 누름을 취소합니다. 내 이모티콘이면 그대로 끌기를 시작하고, 남의 이모티콘이면 사진 넘기기에 맡깁니다.
 * 남의 이모티콘에 말풍선이 뜬 뒤 누른 채 움직이면 훑기입니다. 손가락 밑의 이모티콘으로 말풍선이 바로 바뀌고, 벗어나면 말풍선만 사라집니다. 훑는 동안 사진은 넘어가지 않습니다.
 * 내 이모티콘은 말풍선이 뜬 뒤에 움직여도 끌기입니다.
 * 내 이모티콘은 누르는 순간 사진 넘기기로 이벤트를 보내지 않습니다.
 */
export function useStickerPress({ areaRef, findSticker, onDragMove, onDrop }: StickerPressOptions) {
  const [press, setPress] = useState<StickerPress | null>(null);
  const [isPressShown, setIsPressShown] = useState(false);
  // 훑다가 이모티콘 사이 빈 곳에 있으면 false. 사진을 덮은 막은 그대로 두고 말풍선만 감춘다
  const [isOnSticker, setIsOnSticker] = useState(false);
  const [drag, setDrag] = useState<StickerDrag | null>(null);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const cleanupRef = useRef<() => void>(undefined);
  const isScanningRef = useRef(false);
  useEffect(
    () => () => {
      clearTimeout(exitTimerRef.current);
      cleanupRef.current?.();
    },
    [],
  );

  // iOS는 손가락이 닿은 뒤에 붙인 touchmove 리스너로는 스크롤을 막지 못해 미리 붙여 둔다
  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    const holdScroll = (event: TouchEvent) => {
      if (isScanningRef.current && event.cancelable) event.preventDefault();
    };
    area.addEventListener('touchmove', holdScroll, { passive: false });
    return () => area.removeEventListener('touchmove', holdScroll);
  }, [areaRef]);

  const showPress = (next: StickerPress) => {
    clearTimeout(exitTimerRef.current);
    setPress(next);
    setIsPressShown(true);
    setIsOnSticker(true);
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
    let shownId: string | null = sticker.id;
    const pressTimer = setTimeout(() => {
      isPressed = true;
      isScanningRef.current = !sticker.isMine;
      showPress({ photoId, sticker, center });
    }, LONG_PRESS_DELAY);

    const cleanup = () => {
      clearTimeout(pressTimer);
      isScanningRef.current = false;
      window.removeEventListener('pointermove', move, true);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      cleanupRef.current = undefined;
    };
    const release = () => {
      cleanup();
      if (isPressed) hidePress();
    };

    const scan = (point: PhotoPoint) => {
      const found = findSticker(point);
      const foundId = found?.sticker.id ?? null;
      if (foundId === shownId) return;
      shownId = foundId;
      if (found) showPress({ photoId, ...found });
      else setIsOnSticker(false);
    };

    function move(e: PointerEvent) {
      if (e.pointerId !== pointerId) return;
      const point = { x: e.clientX, y: e.clientY };
      if (isScanningRef.current) {
        // 캡처 단계에서 멈춰 사진 넘기기까지 가지 않게 한다
        e.stopPropagation();
        scan(point);
        return;
      }
      if (!isDragging) {
        if (Math.hypot(point.x - start.x, point.y - start.y) <= LONG_PRESS_MOVE_TOLERANCE) return;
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
    window.addEventListener('pointermove', move, true);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  return { press, isPressShown, isBubbleShown: isPressShown && isOnSticker, drag, startPress };
}
