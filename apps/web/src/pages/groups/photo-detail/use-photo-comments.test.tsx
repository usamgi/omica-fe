import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  servCreateComment,
  servDeleteComment,
  servFetchPhotoComments,
} from '@/services/photos/photo-services';
import type { CommentListResponse, CommentResponse } from '@/services/photos/photo-types';
import { photoQueries } from '@/services/photos/queries';
import { ApiError } from '@/shared/api/api-fetch';

import type { PhotoComment, StickerAuthor } from './group-photo';
import { usePhotoComments } from './use-photo-comments';

vi.mock('@/services/photos/photo-services', () => ({
  servCreateComment: vi.fn(),
  servDeleteComment: vi.fn(),
  servFetchPhotoComments: vi.fn(),
}));

const ROOM_ID = 'room-1';
const ME: StickerAuthor = { memberId: 'me', name: '지우', avatarUrl: 'me.jpg' };
const MINJI: StickerAuthor = { memberId: 'minji', name: '민지', avatarUrl: 'minji.jpg' };
/** 서버에서 읽은 민지의 댓글. id는 서버 번호 그대로입니다. */
const OLD: PhotoComment = {
  id: '11',
  author: MINJI,
  text: '좋다',
  timeText: '1시간 전',
  isMine: false,
};
const MINE: PhotoComment = { ...OLD, id: '12', author: ME, isMine: true };

function response(commentId: number, content: string): CommentResponse {
  return {
    commentId,
    member: { memberId: 'me', nickname: '지우', profileImageUrl: 'me.jpg' },
    content,
    createdAt: '2026-12-12T09:00:00Z',
    isMine: true,
  };
}

interface RenderOptions {
  previousCounts?: Record<string, number>;
  onSyncError?: (error: unknown) => void;
  queryClient?: QueryClient;
}

function renderComments(
  comments: Record<string, PhotoComment[]>,
  {
    previousCounts = {},
    onSyncError = vi.fn(),
    queryClient = new QueryClient(),
  }: RenderOptions = {},
) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return renderHook(() => usePhotoComments(ROOM_ID, comments, previousCounts, ME, onSyncError), {
    wrapper,
  });
}

beforeEach(() => {
  vi.mocked(servCreateComment).mockReset();
  vi.mocked(servDeleteComment).mockReset().mockResolvedValue(undefined);
  vi.mocked(servFetchPhotoComments).mockReset();
});

describe('usePhotoComments', () => {
  it('보낸 댓글을 그 사진의 맨 뒤에 내 댓글로 바로 붙이고 서버에 보낸다', () => {
    vi.mocked(servCreateComment).mockResolvedValue(response(20, '나도 가 볼래'));
    const { result } = renderComments({ a: [OLD], b: [] });

    act(() => {
      result.current.send('a', '나도 가 볼래');
    });

    expect(result.current.commentsOf('a')).toEqual([
      OLD,
      { id: 'sent-1', author: ME, text: '나도 가 볼래', timeText: '방금', isMine: true },
    ]);
    expect(result.current.commentsOf('b')).toEqual([]);
    expect(servCreateComment).toHaveBeenCalledExactlyOnceWith(ROOM_ID, 'a', '나도 가 볼래');
  });

  it('여러 번 보내도 댓글 id가 겹치지 않는다', () => {
    vi.mocked(servCreateComment).mockReturnValue(new Promise(() => {}));
    const { result } = renderComments({ a: [] });

    act(() => {
      result.current.send('a', '하나');
    });
    act(() => {
      result.current.send('a', '둘');
    });

    const ids = result.current.commentsOf('a').map(({ id }) => id);
    expect(new Set(ids).size).toBe(2);
  });

  it('서버가 남기기를 거절하면 그 댓글을 빼고 에러를 알린다', async () => {
    const error = new ApiError(400, '500자까지 남길 수 있어요');
    vi.mocked(servCreateComment).mockRejectedValue(error);
    const onSyncError = vi.fn();
    const { result } = renderComments({ a: [OLD] }, { onSyncError });

    act(() => {
      result.current.send('a', '길다');
    });

    await waitFor(() => expect(onSyncError).toHaveBeenCalledExactlyOnceWith(error));
    expect(result.current.commentsOf('a')).toEqual([OLD]);
  });

  it('지운 댓글만 그 사진에서 빠지고 서버 번호로 지운다', async () => {
    const { result } = renderComments({ a: [OLD, MINE], b: [OLD] });

    act(() => {
      result.current.remove('a', '12');
    });

    expect(result.current.commentsOf('a')).toEqual([OLD]);
    expect(result.current.commentsOf('b')).toEqual([OLD]);
    await waitFor(() => expect(servDeleteComment).toHaveBeenCalledExactlyOnceWith(12));
  });

  it('지우기를 서버가 거절하면 원래 자리로 돌아오고 에러를 알린다', async () => {
    const error = new ApiError(403, '내 댓글만 지울 수 있어요');
    vi.mocked(servDeleteComment).mockRejectedValue(error);
    const onSyncError = vi.fn();
    const last: PhotoComment = { ...OLD, id: '13' };
    const { result } = renderComments({ a: [OLD, MINE, last] }, { onSyncError });

    act(() => {
      result.current.remove('a', '12');
    });

    await waitFor(() => expect(onSyncError).toHaveBeenCalledExactlyOnceWith(error));
    expect(result.current.commentsOf('a')).toEqual([OLD, MINE, last]);
  });

  it('방금 남긴 댓글을 지우면 남기기가 끝나 받은 번호로 지운다', async () => {
    let finishCreate: (comment: CommentResponse) => void = () => {};
    vi.mocked(servCreateComment).mockReturnValue(
      new Promise((resolve) => {
        finishCreate = resolve;
      }),
    );
    const { result } = renderComments({ a: [] });
    let sentId = '';

    act(() => {
      sentId = result.current.send('a', '오타').id;
    });
    act(() => {
      result.current.remove('a', sentId);
    });
    expect(servDeleteComment).not.toHaveBeenCalled();

    await act(async () => {
      finishCreate(response(30, '오타'));
    });

    expect(servDeleteComment).toHaveBeenCalledExactlyOnceWith(30);
    expect(result.current.commentsOf('a')).toEqual([]);
  });

  it('남기기와 지우기가 저장되면 다시 들어와도 맞게 보이도록 댓글 캐시를 고친다', async () => {
    vi.mocked(servCreateComment).mockResolvedValue(response(20, '새 댓글'));
    const queryClient = new QueryClient();
    const { queryKey } = photoQueries.comments(ROOM_ID, 'a');
    const cached: CommentListResponse = {
      comments: [{ ...response(12, '내 옛 댓글') }],
      previousCount: 0,
      hasPrevious: false,
    };
    queryClient.setQueryData(queryKey, cached);
    const { result } = renderComments({ a: [MINE] }, { queryClient });

    act(() => {
      result.current.send('a', '새 댓글');
      result.current.remove('a', '12');
    });

    await waitFor(() =>
      expect(
        queryClient.getQueryData(queryKey)?.comments.map(({ commentId }) => commentId),
      ).toEqual([20]),
    );
  });

  describe('이전 댓글', () => {
    it('가장 오래된 댓글보다 앞선 쪽을 읽어 앞에 붙이고 남은 수를 바꾼다', async () => {
      vi.mocked(servFetchPhotoComments).mockResolvedValue({
        comments: [{ ...response(5, '처음'), isMine: false }],
        previousCount: 3,
        hasPrevious: true,
      });
      const { result } = renderComments({ a: [OLD, MINE] }, { previousCounts: { a: 4 } });
      expect(result.current.previousCountOf('a')).toBe(4);

      act(() => {
        result.current.loadPrevious('a');
      });

      await waitFor(() => expect(result.current.previousCountOf('a')).toBe(3));
      expect(servFetchPhotoComments).toHaveBeenCalledExactlyOnceWith(ROOM_ID, 'a', undefined, 11);
      expect(result.current.commentsOf('a').map(({ id }) => id)).toEqual(['5', '11', '12']);
    });

    it('남은 이전 댓글이 없으면 읽지 않는다', () => {
      const { result } = renderComments({ a: [OLD] });

      act(() => {
        result.current.loadPrevious('a');
      });

      expect(servFetchPhotoComments).not.toHaveBeenCalled();
    });

    it('읽는 중에 다시 눌러도 한 번만 읽는다', () => {
      vi.mocked(servFetchPhotoComments).mockReturnValue(new Promise(() => {}));
      const { result } = renderComments({ a: [OLD] }, { previousCounts: { a: 4 } });

      act(() => {
        result.current.loadPrevious('a');
        result.current.loadPrevious('a');
      });

      expect(servFetchPhotoComments).toHaveBeenCalledOnce();
    });

    it('읽지 못하면 보던 댓글을 그대로 두고 에러를 알린다', async () => {
      const error = new ApiError(500, '');
      vi.mocked(servFetchPhotoComments).mockRejectedValue(error);
      const onSyncError = vi.fn();
      const { result } = renderComments({ a: [OLD] }, { previousCounts: { a: 4 }, onSyncError });

      act(() => {
        result.current.loadPrevious('a');
      });

      await waitFor(() => expect(onSyncError).toHaveBeenCalledExactlyOnceWith(error));
      expect(result.current.commentsOf('a')).toEqual([OLD]);
      expect(result.current.previousCountOf('a')).toBe(4);
    });
  });

  it('차단한 사람의 댓글은 모든 사진에서 빠지고 다른 사람 댓글은 남는다', () => {
    const { result } = renderComments({ a: [OLD, MINE], b: [{ ...OLD, id: '13' }] });

    act(() => {
      result.current.block('minji');
    });

    expect(result.current.commentsOf('a')).toEqual([MINE]);
    expect(result.current.commentsOf('b')).toEqual([]);
  });

  it('다시 그려도 바뀌지 않은 사진은 같은 댓글 배열을 돌려준다', () => {
    const { result, rerender } = renderComments({ a: [OLD] });
    const before = [result.current.commentsOf('a'), result.current.commentsOf('none')];

    rerender();

    expect(result.current.commentsOf('a')).toBe(before[0]);
    expect(result.current.commentsOf('none')).toBe(before[1]);
  });
});
