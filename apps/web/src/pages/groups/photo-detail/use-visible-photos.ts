import { useMemo, useState } from 'react';

import type { GroupPhoto } from './group-photo';

/**
 * @description 내가 지운 사진과 차단한 사람의 사진·이모티콘을 뺀 사진 목록을 돌려줍니다 (ROM-04r3, 04t3).
 *
 * @remarks 서버에서 지우거나 차단한 뒤 이 화면에서 바로 빼는 데 씁니다. 다시 들어오면 서버 목록이 같은 결과를 줍니다.
 * 잠김은 그룹마다 따로 판단해, 이 그룹에서 내 사진을 지우면 남은 친구 사진이 모두 잠깁니다.
 * 차단은 회원 id로 가립니다.
 * @param photos 이모티콘이 붙은 그날의 사진
 */
export function useVisiblePhotos(photos: GroupPhoto[]) {
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [blockedIds, setBlockedIds] = useState<string[]>([]);

  const visiblePhotos = useMemo(() => {
    if (deletedIds.length === 0 && blockedIds.length === 0) return photos;
    const isMineDeleted = photos.some(({ id, isMine }) => isMine && deletedIds.includes(id));
    return photos
      .filter(({ id, authorId }) => !deletedIds.includes(id) && !blockedIds.includes(authorId))
      .map((photo) => ({
        ...photo,
        isLocked: photo.isLocked || isMineDeleted,
        stickers: photo.stickers.filter(({ author }) => !blockedIds.includes(author.memberId)),
      }));
  }, [photos, deletedIds, blockedIds]);

  const deletePhoto = (photoId: string) => setDeletedIds((prev) => [...prev, photoId]);

  const blockAuthor = (memberId: string) =>
    setBlockedIds((prev) => (prev.includes(memberId) ? prev : [...prev, memberId]));

  return { visiblePhotos, deletePhoto, blockAuthor };
}
