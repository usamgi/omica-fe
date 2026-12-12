import { useQueryClient } from '@tanstack/react-query';
import { useMemo, useRef, useState } from 'react';

import {
  servCreateComment,
  servDeleteComment,
  servFetchPhotoComments,
} from '@/services/photos/photo-services';
import type { CommentResponse } from '@/services/photos/photo-types';
import { photoQueries } from '@/services/photos/queries';

import type { PhotoComment, StickerAuthor } from './group-photo';
import { toComment } from './group-photo-mapper';

/** 댓글이 없는 사진. 매번 같은 배열을 돌려주어 받는 쪽이 바뀌지 않았다고 알 수 있게 한다 */
const NO_COMMENTS: PhotoComment[] = [];

/**
 * @description 사진마다 오래된 순 댓글과 남기기, 지우기, 이전 댓글 읽기, 쓴 사람 차단을 돌려줍니다 (ROM-04d, 04f, 04n3, 04u4).
 *
 * @remarks
 * 남기기와 지우기는 화면에 바로 반영하고 서버에 보냅니다. 서버가 거절하면 화면을 되돌리고 `onSyncError`로 알립니다. 저장되면 댓글 캐시를 바로 고쳐 이 화면에 다시 들어와도 보입니다.
 * 방금 남겨 아직 서버 번호를 모르는 댓글을 지우면, 남기기가 끝나 번호를 받은 뒤에 보냅니다. 새 댓글의 화면 id는 `sent-N`이라 강조가 끊기지 않습니다.
 * 차단한 사람의 댓글은 지우지 않고 내 화면에서만 뺍니다. 사람마다 id가 없어서 이름으로 가립니다.
 * @param roomId 사진을 보는 그룹
 * @param initialComments 사진 id마다 오래된 순 댓글
 * @param initialPreviousCounts 사진 id마다 아직 읽지 않은 이전 댓글 수
 * @param me 새 댓글을 남기는 나
 * @param onSyncError 서버가 거절해 화면을 되돌렸거나 이전 댓글을 읽지 못했을 때 그 에러로 불립니다.
 */
export function usePhotoComments(
  roomId: string,
  initialComments: Record<string, PhotoComment[]>,
  initialPreviousCounts: Record<string, number>,
  me: StickerAuthor,
  onSyncError: (error: unknown) => void,
) {
  const queryClient = useQueryClient();
  const [comments, setComments] = useState(initialComments);
  const [previousCounts, setPreviousCounts] = useState(initialPreviousCounts);
  const [blockedNames, setBlockedNames] = useState<string[]>([]);
  const nextIdRef = useRef(0);
  // 방금 남긴 댓글의 화면 id마다 서버가 줄 번호. 남기지 못했으면 null로 끝난다
  const pendingIdsRef = useRef(new Map<string, Promise<number | null>>());
  const loadingIdsRef = useRef(new Set<string>());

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
  const previousCountOf = (photoId: string) => previousCounts[photoId] ?? 0;

  /** 서버에서 읽은 댓글의 id는 서버 번호 그대로이고, 방금 남긴 것은 남기기가 끝나야 번호를 안다 */
  const commentIdOf = (id: string) => pendingIdsRef.current.get(id) ?? Promise.resolve(Number(id));

  function updateComments(photoId: string, update: (list: PhotoComment[]) => PhotoComment[]) {
    setComments((prev) => ({ ...prev, [photoId]: update(prev[photoId] ?? []) }));
  }

  /** 저장한 결과를 댓글 캐시에 바로 옮기고 서버에서도 다시 읽게 합니다. */
  const saveToCache = (photoId: string, update: (list: CommentResponse[]) => CommentResponse[]) => {
    const { queryKey } = photoQueries.comments(roomId, photoId);
    queryClient.setQueryData(queryKey, (data) =>
      data ? { ...data, comments: update(data.comments) } : data,
    );
    void queryClient.invalidateQueries({ queryKey });
  };

  /** 남긴 댓글을 돌려줍니다. 저장하지 못하면 다시 빠집니다. */
  const send = (photoId: string, text: string) => {
    nextIdRef.current += 1;
    const comment: PhotoComment = {
      id: `sent-${nextIdRef.current}`,
      author: me,
      text,
      timeText: '방금',
      isMine: true,
    };
    updateComments(photoId, (list) => [...list, comment]);

    const created = servCreateComment(roomId, photoId, text)
      .then((response) => {
        saveToCache(photoId, (list) => [
          ...list.filter(({ commentId }) => commentId !== response.commentId),
          response,
        ]);
        return response.commentId;
      })
      .catch((error: unknown) => {
        updateComments(photoId, (list) => list.filter(({ id }) => id !== comment.id));
        onSyncError(error);
        return null;
      });
    pendingIdsRef.current.set(comment.id, created);
    return comment;
  };

  /** 댓글을 지웁니다. 지우지 못하면 원래 자리로 돌아옵니다. */
  const remove = (photoId: string, commentId: string) => {
    const list = comments[photoId] ?? [];
    const index = list.findIndex(({ id }) => id === commentId);
    if (index < 0) return;
    const removed = list[index];
    updateComments(photoId, (prev) => prev.filter(({ id }) => id !== commentId));

    void commentIdOf(commentId)
      .then((serverId) => {
        if (serverId === null) return;
        return servDeleteComment(serverId).then(() =>
          saveToCache(photoId, (prev) => prev.filter((item) => item.commentId !== serverId)),
        );
      })
      .catch((error: unknown) => {
        updateComments(photoId, (prev) => [...prev.slice(0, index), removed, ...prev.slice(index)]);
        onSyncError(error);
      });
  };

  /** 가장 오래된 댓글보다 앞선 댓글을 한 쪽 읽어 앞에 붙입니다. 읽는 중에 다시 부르면 무시합니다. */
  const loadPrevious = (photoId: string) => {
    const oldest = (comments[photoId] ?? []).find(({ id }) => !pendingIdsRef.current.has(id));
    if (!oldest || previousCountOf(photoId) === 0 || loadingIdsRef.current.has(photoId)) return;
    loadingIdsRef.current.add(photoId);
    const now = Date.now();

    servFetchPhotoComments(roomId, photoId, undefined, Number(oldest.id))
      .then((page) => {
        const older = page.comments.map((item) => toComment(item, now));
        updateComments(photoId, (list) => {
          const shown = new Set(list.map(({ id }) => id));
          return [...older.filter(({ id }) => !shown.has(id)), ...list];
        });
        setPreviousCounts((prev) => ({ ...prev, [photoId]: page.previousCount }));
      })
      .catch(onSyncError)
      .finally(() => loadingIdsRef.current.delete(photoId));
  };

  /** 그 사람의 댓글을 모든 사진에서 뺍니다. */
  const block = (author: StickerAuthor) => {
    setBlockedNames((prev) => (prev.includes(author.name) ? prev : [...prev, author.name]));
  };

  return { commentsOf, previousCountOf, send, remove, loadPrevious, block };
}
