import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';

import {
  servCreateReaction,
  servDeleteReaction,
  servMoveReaction,
} from '@/services/photos/photo-services';
import type { ReactionResponse } from '@/services/photos/photo-types';
import { photoQueries } from '@/services/photos/queries';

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
  type PhotoRect,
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
  /** 붙이지 않는 자리(한마디 칩). 여기에 놓으면 가장 가까운 바깥으로 비켜 붙습니다. */
  blocked?: PhotoRect | null;
}

/** 붙였으면 `attached`, 내 이모티콘이 5개라 못 붙였으면 `full`, 사진에 빈 곳이 없어 못 붙였으면 `crowded` */
export type AttachResult = 'attached' | 'full' | 'crowded';

/** 한 번 붙을 때 돌아가는 최대 각도(°) */
const MAX_ROTATION = 10;

function onlyMine(stickers: readonly PhotoSticker[]) {
  return stickers.filter(({ isMine }) => isMine);
}

export function countMyStickers(stickers: readonly PhotoSticker[]) {
  return onlyMine(stickers).length;
}

/**
 * @description 사진마다 붙은 이모티콘을 들고, 붙이고 옮기고 지운 것을 서버에 저장합니다.
 *
 * @remarks
 * 화면에는 바로 반영하고 서버에 보냅니다. 서버가 거절하면 화면을 되돌리고 `onSyncError`로 알립니다. 저장되면 사진 상세 캐시의 이모티콘을 바로 고쳐 이 화면에 다시 들어와도 보입니다.
 * 방금 붙여 아직 서버 번호를 모르는 이모티콘을 옮기거나 지우면, 붙이기가 끝나 번호를 받은 뒤에 보냅니다.
 * 붙이거나 옮길 때 다른 이모티콘이나 한마디 칩과 겹치면 `findFreeSpot`이 고른 가장 가까운 빈 곳으로 비킵니다. 내 이모티콘이 이미 5개인 사진에는 붙이지 않고 `full`을, 빈 곳이 없으면 `crowded`를 돌려줍니다.
 * 친구의 이모티콘은 늘 `serverPhotos`를 따르고, 내 이모티콘은 처음 읽은 뒤로 이 훅이 가집니다. 저장 중인 내 이모티콘을 그사이 다시 읽은 옛 목록이 덮지 않게 하려는 것입니다.
 * @param roomId 사진을 보는 그룹
 * @param serverPhotos 서버에서 읽은 그날 사진. 다시 읽을 때마다 새로 넘깁니다.
 * @param me 새로 붙이는 이모티콘의 붙인 사람
 * @param onSyncError 서버가 거절해 화면을 되돌렸을 때 그 에러로 불립니다.
 */
export function usePhotoStickers(
  roomId: string,
  serverPhotos: readonly GroupPhoto[],
  me: StickerAuthor,
  onSyncError: (error: unknown) => void,
) {
  const queryClient = useQueryClient();
  const [mineByPhoto, setMineByPhoto] = useState<Record<string, PhotoSticker[]>>(() =>
    Object.fromEntries(serverPhotos.map(({ id, stickers }) => [id, onlyMine(stickers)])),
  );
  const [lastAttached, setLastAttached] = useState<AttachedSticker | null>(null);
  const nextIdRef = useRef(0);
  // 방금 붙인 이모티콘의 화면 id마다 서버가 줄 번호. 붙이지 못했으면 null로 끝난다
  const pendingIdsRef = useRef(new Map<string, Promise<number | null>>());

  const serverStickersOf = (photoId: string) =>
    serverPhotos.find(({ id }) => id === photoId)?.stickers ?? [];

  const stickersOf = (photoId: string) => {
    const fromServer = serverStickersOf(photoId);
    return [
      ...fromServer.filter(({ isMine }) => !isMine),
      ...(mineByPhoto[photoId] ?? onlyMine(fromServer)),
    ];
  };

  /** 서버에서 읽은 이모티콘의 id는 서버 번호 그대로이고, 방금 붙인 것은 붙이기가 끝나야 번호를 안다 */
  const reactionIdOf = (stickerId: string) =>
    pendingIdsRef.current.get(stickerId) ?? Promise.resolve(Number(stickerId));

  /**
   * 저장한 결과를 사진 상세 캐시에 바로 옮기고 서버에서도 다시 읽게 합니다.
   * 다시 읽기가 끝나기 전에 화면을 나가 취소돼도, 다시 들어오면 캐시의 이모티콘이 맞게 보입니다.
   */
  const saveToCache = (
    photoId: string,
    update: (reactions: ReactionResponse[]) => ReactionResponse[],
  ) => {
    const { queryKey } = photoQueries.detail(roomId, photoId);
    queryClient.setQueryData(queryKey, (detail) =>
      detail ? { ...detail, reactions: update(detail.reactions) } : detail,
    );
    void queryClient.invalidateQueries({ queryKey });
  };

  const attach = (
    photoId: string,
    emoji: string,
    dropped: PhotoPoint,
    { isDropped = false, blocked = null }: AttachOptions = {},
  ): AttachResult => {
    const stickers = stickersOf(photoId);
    if (countMyStickers(stickers) >= MAX_MY_STICKERS) return 'full';

    const origin = clampToPhoto(dropped);
    const spot = findFreeSpot(dropped, stickers.map(ratioToPoint), blocked);
    if (!spot) return 'crowded';
    const isMoved = spot.x !== origin.x || spot.y !== origin.y;
    const rotation = (Math.random() * 2 - 1) * MAX_ROTATION;
    nextIdRef.current += 1;
    const sticker: PhotoSticker = {
      id: `mine-${nextIdRef.current}`,
      emoji,
      ...pointToRatio(spot),
      isMine: true,
      author: me,
      timeText: '방금',
      rotation,
    };

    updateMine(photoId, (list) => [...list, sticker]);
    setLastAttached({
      photoId,
      stickerId: sticker.id,
      touch: isDropped && isMoved ? pointToRatio(origin) : undefined,
    });

    const created = servCreateReaction(roomId, photoId, {
      emoji,
      posX: sticker.x,
      posY: sticker.y,
      rotation,
    })
      .then((reaction) => {
        saveToCache(photoId, (reactions) => [
          ...reactions.filter(({ reactionId }) => reactionId !== reaction.reactionId),
          reaction,
        ]);
        return reaction.reactionId;
      })
      .catch((error: unknown) => {
        updateMine(photoId, (list) => list.filter(({ id }) => id !== sticker.id));
        onSyncError(error);
        return null;
      });
    pendingIdsRef.current.set(sticker.id, created);
    return 'attached';
  };

  function updateMine(photoId: string, update: (stickers: PhotoSticker[]) => PhotoSticker[]) {
    setMineByPhoto((prev) => ({
      ...prev,
      [photoId]: update(prev[photoId] ?? onlyMine(serverStickersOf(photoId))),
    }));
  }

  /** 붙은 이모티콘을 놓은 자리로 옮깁니다. 사진 밖이면 안쪽 범위로 당기고, 다른 이모티콘이나 한마디 칩(`blocked`)과 겹치면 가장 가까운 빈 곳으로 비킵니다. 빈 곳이 없거나 저장하지 못하면 원래 자리로 돌아갑니다. */
  const move = (
    photoId: string,
    stickerId: string,
    dropped: PhotoPoint,
    blocked: PhotoRect | null = null,
  ) => {
    const stickers = stickersOf(photoId);
    const before = stickers.find(({ id }) => id === stickerId);
    if (!before) return;
    const others = stickers.filter(({ id }) => id !== stickerId).map(ratioToPoint);
    const spot = findFreeSpot(dropped, others, blocked);
    if (!spot) return;
    const ratio = pointToRatio(spot);
    const placeAt = (point: PhotoPoint) =>
      updateMine(photoId, (list) =>
        list.map((sticker) => (sticker.id === stickerId ? { ...sticker, ...point } : sticker)),
      );
    placeAt(ratio);

    void reactionIdOf(stickerId)
      .then((reactionId) => {
        if (reactionId === null) return;
        return servMoveReaction(roomId, photoId, reactionId, { posX: ratio.x, posY: ratio.y }).then(
          () =>
            saveToCache(photoId, (reactions) =>
              reactions.map((reaction) =>
                reaction.reactionId === reactionId
                  ? { ...reaction, posX: ratio.x, posY: ratio.y }
                  : reaction,
              ),
            ),
        );
      })
      .catch((error: unknown) => {
        placeAt({ x: before.x, y: before.y });
        onSyncError(error);
      });
  };

  /** 붙은 이모티콘을 뗍니다. 저장하지 못하면 원래 자리에 다시 붙습니다. */
  const remove = (photoId: string, stickerId: string) => {
    const stickers = onlyMine(stickersOf(photoId));
    const index = stickers.findIndex(({ id }) => id === stickerId);
    if (index < 0) return;
    const removed = stickers[index];
    updateMine(photoId, (list) => list.filter(({ id }) => id !== stickerId));

    void reactionIdOf(stickerId)
      .then((reactionId) => {
        if (reactionId === null) return;
        return servDeleteReaction(roomId, photoId, reactionId).then(() =>
          saveToCache(photoId, (reactions) =>
            reactions.filter((reaction) => reaction.reactionId !== reactionId),
          ),
        );
      })
      .catch((error: unknown) => {
        updateMine(photoId, (list) => [...list.slice(0, index), removed, ...list.slice(index)]);
        onSyncError(error);
      });
  };

  const photos = serverPhotos.map((photo) => ({
    ...photo,
    // 잠긴 사진의 수에는 내 이모티콘도 들어 있어, 여기서 더하면 두 번 세게 된다
    stickers: photo.isLocked ? [] : stickersOf(photo.id),
  }));

  return { photos, attach, move, remove, lastAttached };
}
