import { useRef, useState } from 'react';

import {
  MAX_MY_STICKERS,
  type GroupPhoto,
  type PhotoSticker,
  type StickerAuthor,
} from './group-photo';
import {
  clampToPhoto,
  findFreeSpot,
  pointToRatio,
  ratioToPoint,
  type PhotoPoint,
} from './sticker-placement';

/** 방금 붙은 이모티콘. 붙는 움직임과 흰 원을 이 이모티콘에만 그립니다. */
export interface AttachedSticker {
  photoId: string;
  stickerId: string;
  /** 놓은 자리가 차서 비켜 붙었을 때 손 뗀 자리(0~1 비율). 터치 자국을 그립니다. */
  touch?: PhotoPoint;
}

interface AttachOptions {
  /** 끌어다 놓았으면 `true`. 비켜 붙을 때 손 뗀 자리에 터치 자국을 남깁니다. */
  isDropped?: boolean;
}

/** 붙였으면 `attached`, 내 이모티콘이 5개라 못 붙였으면 `full` */
export type AttachResult = 'attached' | 'full';

/** 한 번 붙을 때 돌아가는 최대 각도(°) */
const MAX_ROTATION = 10;

export function countMyStickers(stickers: readonly PhotoSticker[]) {
  return stickers.filter(({ isMine }) => isMine).length;
}

/**
 * @description 사진마다 붙은 이모티콘을 들고, 붙이고 옮기고 지웁니다.
 *
 * @remarks
 * 서버가 붙기 전이라 화면 안에서만 기억합니다. 붙일 자리는 `findFreeSpot`으로 겹치지 않게 고릅니다.
 * 내 이모티콘이 이미 5개인 사진에는 붙이지 않고 `full`을 돌려줍니다. 옮길 때는 겹쳐도 비키지 않습니다 (ROM-04p).
 * @param me 새로 붙이는 이모티콘의 붙인 사람
 */
export function usePhotoStickers(initialPhotos: readonly GroupPhoto[], me: StickerAuthor) {
  const [stickersByPhoto, setStickersByPhoto] = useState<Record<string, PhotoSticker[]>>(() =>
    Object.fromEntries(initialPhotos.map(({ id, stickers }) => [id, stickers])),
  );
  const [lastAttached, setLastAttached] = useState<AttachedSticker | null>(null);
  const nextIdRef = useRef(0);

  const attach = (
    photoId: string,
    emoji: string,
    dropped: PhotoPoint,
    { isDropped = false }: AttachOptions = {},
  ): AttachResult => {
    const stickers = stickersByPhoto[photoId] ?? [];
    if (countMyStickers(stickers) >= MAX_MY_STICKERS) return 'full';

    const origin = clampToPhoto(dropped);
    const spot = findFreeSpot(dropped, stickers.map(ratioToPoint));
    const isMoved = spot.x !== origin.x || spot.y !== origin.y;
    nextIdRef.current += 1;
    const sticker: PhotoSticker = {
      id: `mine-${nextIdRef.current}`,
      emoji,
      ...pointToRatio(spot),
      isMine: true,
      author: me,
      timeText: '방금',
      rotation: (Math.random() * 2 - 1) * MAX_ROTATION,
    };

    setStickersByPhoto((prev) => ({ ...prev, [photoId]: [...(prev[photoId] ?? []), sticker] }));
    setLastAttached({
      photoId,
      stickerId: sticker.id,
      touch: isDropped && isMoved ? pointToRatio(origin) : undefined,
    });
    return 'attached';
  };

  const updateStickers = (photoId: string, update: (stickers: PhotoSticker[]) => PhotoSticker[]) =>
    setStickersByPhoto((prev) => ({ ...prev, [photoId]: update(prev[photoId] ?? []) }));

  /** 붙은 이모티콘을 놓은 자리로 옮깁니다. 사진 밖이면 안쪽 범위로 당깁니다. */
  const move = (photoId: string, stickerId: string, dropped: PhotoPoint) => {
    const ratio = pointToRatio(clampToPhoto(dropped));
    updateStickers(photoId, (stickers) =>
      stickers.map((sticker) => (sticker.id === stickerId ? { ...sticker, ...ratio } : sticker)),
    );
  };

  const remove = (photoId: string, stickerId: string) =>
    updateStickers(photoId, (stickers) => stickers.filter(({ id }) => id !== stickerId));

  const photos = initialPhotos.map((photo) => ({
    ...photo,
    stickers: stickersByPhoto[photo.id] ?? photo.stickers,
  }));

  return { photos, attach, move, remove, lastAttached };
}
