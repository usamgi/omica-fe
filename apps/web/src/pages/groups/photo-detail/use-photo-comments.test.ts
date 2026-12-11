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

  it('지운 댓글만 그 사진에서 빠진다', () => {
    const mine: PhotoComment = { ...OLD, id: 'c2', author: ME, isMine: true };
    const { result } = renderHook(() => usePhotoComments({ a: [OLD, mine], b: [OLD] }, ME));

    act(() => {
      result.current.remove('a', 'c2');
    });

    expect(result.current.commentsOf('a')).toEqual([OLD]);
    expect(result.current.commentsOf('b')).toEqual([OLD]);
  });

  it('차단한 사람의 댓글은 모든 사진에서 빠지고 다른 사람 댓글은 남는다', () => {
    const mine: PhotoComment = { ...OLD, id: 'c2', author: ME, isMine: true };
    const { result } = renderHook(() =>
      usePhotoComments({ a: [OLD, mine], b: [{ ...OLD, id: 'c3' }] }, ME),
    );

    act(() => {
      result.current.block(MINJI);
    });

    expect(result.current.commentsOf('a')).toEqual([mine]);
    expect(result.current.commentsOf('b')).toEqual([]);
  });

  it('차단한 뒤 그 사람이 아닌 댓글은 그대로 남길 수 있다', () => {
    const { result } = renderHook(() => usePhotoComments({ a: [OLD] }, ME));

    act(() => {
      result.current.block(MINJI);
    });
    act(() => {
      result.current.send('a', '나만 남았다');
    });

    expect(result.current.commentsOf('a').map(({ text }) => text)).toEqual(['나만 남았다']);
  });

  it('다시 그려도 바뀌지 않은 사진은 같은 댓글 배열을 돌려준다', () => {
    const { result, rerender } = renderHook(() => usePhotoComments({ a: [OLD] }, ME));
    const before = [result.current.commentsOf('a'), result.current.commentsOf('none')];

    rerender();

    expect(result.current.commentsOf('a')).toBe(before[0]);
    expect(result.current.commentsOf('none')).toBe(before[1]);
  });
});
