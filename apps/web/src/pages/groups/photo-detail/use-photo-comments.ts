import { useState } from 'react';

import type { PhotoComment, StickerAuthor } from './group-photo';

/**
 * @description 사진마다 오래된 순 댓글과 새 댓글 남기기를 돌려줍니다 (ROM-04d, 04f).
 *
 * @remarks 댓글 API가 없어서 이 화면 안에서만 남습니다. 새 댓글의 주인은 `me`, 시각은 '방금'입니다.
 * @param initialComments 사진 id마다 오래된 순 댓글
 * @param me 새 댓글을 남기는 나
 */
export function usePhotoComments(
  initialComments: Record<string, PhotoComment[]>,
  me: StickerAuthor,
) {
  const [comments, setComments] = useState(initialComments);
  const [sentCount, setSentCount] = useState(0);

  const commentsOf = (photoId: string) => comments[photoId] ?? [];

  /** 남긴 댓글을 돌려줍니다. */
  const send = (photoId: string, text: string) => {
    const comment: PhotoComment = {
      id: `sent-${sentCount + 1}`,
      author: me,
      text,
      timeText: '방금',
      isMine: true,
    };
    setSentCount(sentCount + 1);
    setComments((prev) => ({ ...prev, [photoId]: [...(prev[photoId] ?? []), comment] }));
    return comment;
  };

  return { commentsOf, send };
}
