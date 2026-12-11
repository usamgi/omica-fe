import { useMemo, useState } from 'react';

import type { PhotoComment, StickerAuthor } from './group-photo';

/** 댓글이 없는 사진. 매번 같은 배열을 돌려주어 받는 쪽이 바뀌지 않았다고 알 수 있게 한다 */
const NO_COMMENTS: PhotoComment[] = [];

/**
 * @description 사진마다 오래된 순 댓글과 남기기, 지우기, 쓴 사람 차단을 돌려줍니다 (ROM-04d, 04f, 04n3, 04u4).
 *
 * @remarks 댓글 API가 없어서 이 화면 안에서만 남습니다. 새 댓글의 주인은 `me`, 시각은 '방금'입니다.
 * 차단한 사람의 댓글은 지우지 않고 내 화면에서만 뺍니다. 사람마다 id가 없어서 이름으로 가립니다.
 * @param initialComments 사진 id마다 오래된 순 댓글
 * @param me 새 댓글을 남기는 나
 */
export function usePhotoComments(
  initialComments: Record<string, PhotoComment[]>,
  me: StickerAuthor,
) {
  const [comments, setComments] = useState(initialComments);
  const [sentCount, setSentCount] = useState(0);
  const [blockedNames, setBlockedNames] = useState<string[]>([]);

  const visible = useMemo(() => {
    if (blockedNames.length === 0) return comments;
    return Object.fromEntries(
      Object.entries(comments).map(([photoId, list]) => [
        photoId,
        list.filter(({ author }) => !blockedNames.includes(author.name)),
      ]),
    );
  }, [comments, blockedNames]);

  const commentsOf = (photoId: string) => visible[photoId] ?? NO_COMMENTS;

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

  const remove = (photoId: string, commentId: string) => {
    setComments((prev) => ({
      ...prev,
      [photoId]: (prev[photoId] ?? []).filter(({ id }) => id !== commentId),
    }));
  };

  /** 그 사람의 댓글을 모든 사진에서 뺍니다. */
  const block = (author: StickerAuthor) => {
    setBlockedNames((prev) => (prev.includes(author.name) ? prev : [...prev, author.name]));
  };

  return { commentsOf, send, remove, block };
}
