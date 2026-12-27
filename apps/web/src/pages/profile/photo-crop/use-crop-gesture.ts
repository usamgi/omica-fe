import { useEffect, type Dispatch, type RefObject, type SetStateAction } from 'react';

import { moveCrop, scaleCrop } from './crop-circle';
import type { SquareCrop } from './crop-profile-photo';

/** 휠 한 칸(deltaY 100)에 원이 약 18% 커지거나 줄어드는 감도 */
const WHEEL_ZOOM_SPEED = 0.002;

export interface PhotoSize {
  width: number;
  height: number;
}

interface Point {
  x: number;
  y: number;
}

function midpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/**
 * @description 사진 칸에 원 옮기기(한 손가락 끌기)와 크기 맞추기(두 손가락 벌리기, 데스크톱 휠)를 붙입니다.
 *
 * @remarks
 * 손가락이 움직인 화면 거리를 원본 사진 픽셀로 바꿔 `setCrop`에 넘깁니다. 두 손가락은 벌린 만큼 키우고, 가운데가 움직인 만큼 옮깁니다.
 * `box`는 사진과 같은 비율로 그려져야 하고 `touch-action: none`이어야 브라우저의 스크롤과 화면 확대가 끼어들지 않습니다. iOS의 화면 확대(`gesturestart`)도 여기서 막습니다.
 * @param box 사진을 그린 칸. 원은 이 칸 위에 그립니다.
 * @param photo 원본 사진 크기. 사진을 읽기 전에는 `null`이라 아무것도 붙이지 않습니다.
 */
export function useCropGesture(
  box: RefObject<HTMLElement | null>,
  photo: PhotoSize | null,
  setCrop: Dispatch<SetStateAction<SquareCrop | null>>,
) {
  useEffect(() => {
    const element = box.current;
    if (!element || !photo) return;

    const { width, height } = photo;
    const pointers = new Map<number, Point>();
    const controller = new AbortController();
    const { signal } = controller;

    /** 화면 1px이 원본 사진 몇 px인지. 칸이 그려지지 않았으면 0 */
    const photoPixelsPerScreenPixel = () => {
      const shown = element.getBoundingClientRect().width;
      return shown > 0 ? width / shown : 0;
    };
    const update = (change: (crop: SquareCrop) => SquareCrop) =>
      setCrop((crop) => (crop ? change(crop) : crop));

    element.addEventListener(
      'pointerdown',
      (event) => {
        if (pointers.size >= 2) return;
        element.setPointerCapture(event.pointerId);
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      },
      { signal },
    );

    element.addEventListener(
      'pointermove',
      (event) => {
        const last = pointers.get(event.pointerId);
        const scale = photoPixelsPerScreenPixel();
        if (!last || scale === 0) return;
        const next = { x: event.clientX, y: event.clientY };

        if (pointers.size === 1) {
          const dx = (next.x - last.x) * scale;
          const dy = (next.y - last.y) * scale;
          update((crop) => moveCrop(crop, dx, dy, width, height));
        } else {
          const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
          if (other) {
            const before = Math.hypot(last.x - other.x, last.y - other.y);
            const after = Math.hypot(next.x - other.x, next.y - other.y);
            const from = midpoint(last, other);
            const to = midpoint(next, other);
            const factor = before > 0 ? after / before : 1;
            update((crop) =>
              moveCrop(
                scaleCrop(crop, factor, width, height),
                (to.x - from.x) * scale,
                (to.y - from.y) * scale,
                width,
                height,
              ),
            );
          }
        }
        pointers.set(event.pointerId, next);
      },
      { signal },
    );

    const lift = (event: PointerEvent) => pointers.delete(event.pointerId);
    element.addEventListener('pointerup', lift, { signal });
    element.addEventListener('pointercancel', lift, { signal });

    element.addEventListener(
      'wheel',
      (event) => {
        event.preventDefault();
        const factor = Math.exp(-event.deltaY * WHEEL_ZOOM_SPEED);
        update((crop) => scaleCrop(crop, factor, width, height));
      },
      { signal, passive: false },
    );
    // iOS는 touch-action만으로 두 손가락 화면 확대를 다 막지 못한다
    element.addEventListener('gesturestart', (event) => event.preventDefault(), { signal });

    return () => controller.abort();
  }, [box, photo, setCrop]);
}
