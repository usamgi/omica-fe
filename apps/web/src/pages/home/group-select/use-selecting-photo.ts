import { useEffect, useEffectEvent } from 'react';

import type { BoardPhoto, HomeBoard } from '@/pages/home/home-types';
import type { HomeOverlayControl } from '@/pages/home/use-home-overlay';

/** 그룹이 여럿이거나, 하나여도 다른 그룹에 더 올릴 수 있는 내 사진이면 고르는 창을 띄웁니다. */
function needsGroupSelect({ groupCount = 0, canAddGroup = false }: BoardPhoto) {
  return groupCount > 1 || (groupCount === 1 && canAddGroup);
}

/** 고를 그룹이 있는 사진이면 그룹을 고르게 하고, 아니면 바로 엽니다. `photo`는 고르는 중인 사진이고, 고르는 사이 그 사진이 지워지면 `undefined`가 되어 창이 사라지고 기록도 정리합니다. */
export function useSelectingPhoto(
  board: HomeBoard,
  { overlay, open, close }: HomeOverlayControl,
  openPhoto: (photo: BoardPhoto) => void,
) {
  const photoId = overlay?.kind === 'group-select' ? overlay.photoId : null;
  const photos = board.myPhoto ? [board.myPhoto, ...board.friendPhotos] : board.friendPhotos;
  const photo = photos.find(({ id }) => id === photoId);
  const isPhotoGone = photoId !== null && !photo;
  const closeGone = useEffectEvent(close);

  useEffect(() => {
    if (isPhotoGone) closeGone();
  }, [isPhotoGone]);

  return {
    photo,
    press: (pressed: BoardPhoto) =>
      needsGroupSelect(pressed)
        ? open({ kind: 'group-select', photoId: pressed.id })
        : openPhoto(pressed),
    stop: close,
  };
}
