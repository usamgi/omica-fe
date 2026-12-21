import { useMemo, useState } from 'react';

import type { GroupPhoto } from './group-photo';

/**
 * @description 내가 지운 사진과 차단한 사람의 사진·이모티콘을 뺀 사진 목록을 돌려줍니다 (ROM-04r3, 04t3).
 *
 * @remarks 사진 API가 없어서 이 화면 안에서만 남습니다.
 * 잠김은 그룹마다 따로 판단해, 이 그룹에서 내 사진을 지우면 남은 친구 사진이 모두 잠깁니다.
 * 사람마다 id가 없어서 차단은 이름으로 가립니다.
 * @param photos 이모티콘이 붙은 그날의 사진
 */
export function useVisiblePhotos(photos: GroupPhoto[]) {
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [blockedNames, setBlockedNames] = useState<string[]>([]);

  const visiblePhotos = useMemo(() => {
    if (deletedIds.length === 0 && blockedNames.length === 0) return photos;
    const isMineDeleted = photos.some(({ id, isMine }) => isMine && deletedIds.includes(id));
    return photos
      .filter(
        ({ id, authorName }) => !deletedIds.includes(id) && !blockedNames.includes(authorName),
      )
      .map((photo) => ({
        ...photo,
        isLocked: photo.isLocked || isMineDeleted,
        stickers: photo.stickers.filter(({ author }) => !blockedNames.includes(author.name)),
      }));
  }, [photos, deletedIds, blockedNames]);

  const deletePhoto = (photoId: string) => setDeletedIds((prev) => [...prev, photoId]);

  const blockAuthor = (name: string) =>
    setBlockedNames((prev) => (prev.includes(name) ? prev : [...prev, name]));

  return { visiblePhotos, deletePhoto, blockAuthor };
}
