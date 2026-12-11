import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { PhotoComment, StickerAuthor } from './group-photo';
import { usePhotoComments } from './use-photo-comments';

const ME: StickerAuthor = { name: '지우', avatarUrl: 'me.jpg' };
const MINJI: StickerAuthor = { name: '민지', avatarUrl: 'minji.jpg' };
const OLD: PhotoComment = {
  id: 'c1',
  author: MINJI,
  text: '좋다',
  timeText: '1시간 전',
  isMine: false,
};

describe('usePhotoComments', () => {
  it('보낸 댓글을 그 사진의 맨 뒤에 내 댓글로 붙이고, 다른 사진은 그대로 둔다', () => {
    const { result } = renderHook(() => usePhotoComments({ a: [OLD], b: [] }, ME));

    act(() => {
      result.current.send('a', '나도 가 볼래');
    });

    expect(result.current.commentsOf('a')).toEqual([
      OLD,
      { id: 'sent-1', author: ME, text: '나도 가 볼래', timeText: '방금', isMine: true },
    ]);
    expect(result.current.commentsOf('b')).toEqual([]);
  });

  it('여러 번 보내도 댓글 id가 겹치지 않는다', () => {
    const { result } = renderHook(() => usePhotoComments({ a: [] }, ME));

    act(() => {
      result.current.send('a', '하나');
    });
    act(() => {
      result.current.send('a', '둘');
    });

    const ids = result.current.commentsOf('a').map(({ id }) => id);
    expect(new Set(ids).size).toBe(2);
  });

  it('댓글이 없던 사진에도 보낼 수 있다', () => {
    const { result } = renderHook(() => usePhotoComments({}, ME));

    expect(result.current.commentsOf('new')).toEqual([]);
    act(() => {
      result.current.send('new', '첫 마디');
    });

    expect(result.current.commentsOf('new')).toHaveLength(1);
  });
});
