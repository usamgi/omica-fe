import { afterEach, describe, expect, it, vi } from 'vitest';

import { apiFetch } from '@/shared/api/api-fetch';

import {
  servCreateComment,
  servCreateReaction,
  servDeleteComment,
  servDeleteReaction,
  servFetchPhotoComments,
  servMoveReaction,
} from './photo-services';

vi.mock('@/shared/api/api-fetch', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/api/api-fetch')>()),
  apiFetch: vi.fn(),
}));

afterEach(() => {
  vi.mocked(apiFetch).mockReset();
});

const REACTIONS = '/api/v1/rooms/room-1/photos/photo-1/reactions';

describe('이모티콘', () => {
  it('붙일 때는 이모티콘과 0~1 비율 자리를 POST로 보낸다', async () => {
    const body = { emoji: '🔥', posX: 0.5, posY: 0.25 };

    await servCreateReaction('room-1', 'photo-1', body);

    expect(apiFetch).toHaveBeenCalledWith(REACTIONS, { method: 'POST', body });
  });

  it('옮길 때는 그 이모티콘 번호로 새 자리를 PATCH로 보낸다', async () => {
    await servMoveReaction('room-1', 'photo-1', 7, { posX: 0.1, posY: 0.9 });

    expect(apiFetch).toHaveBeenCalledWith(`${REACTIONS}/7`, {
      method: 'PATCH',
      body: { posX: 0.1, posY: 0.9 },
    });
  });

  it('뗄 때는 그 이모티콘 번호로 DELETE를 보낸다', async () => {
    await servDeleteReaction('room-1', 'photo-1', 7);

    expect(apiFetch).toHaveBeenCalledWith(`${REACTIONS}/7`, { method: 'DELETE' });
  });
});

const COMMENTS = '/api/v1/rooms/room-1/photos/photo-1/comments';

describe('댓글', () => {
  it('처음에는 최신 쪽을 읽고, beforeId를 주면 그 댓글보다 오래된 쪽을 읽는다', async () => {
    await servFetchPhotoComments('room-1', 'photo-1');
    await servFetchPhotoComments('room-1', 'photo-1', undefined, 41);

    expect(apiFetch).toHaveBeenNthCalledWith(1, COMMENTS, {
      query: { size: 100, beforeId: undefined },
      signal: undefined,
    });
    expect(apiFetch).toHaveBeenNthCalledWith(2, COMMENTS, {
      query: { size: 100, beforeId: 41 },
      signal: undefined,
    });
  });

  it('남길 때는 글을 content로 POST한다', async () => {
    await servCreateComment('room-1', 'photo-1', '좋다');

    expect(apiFetch).toHaveBeenCalledWith(COMMENTS, { method: 'POST', body: { content: '좋다' } });
  });

  it('지울 때는 사진 경로 없이 댓글 번호로 DELETE를 보낸다', async () => {
    await servDeleteComment(12);

    expect(apiFetch).toHaveBeenCalledWith('/api/v1/comments/12', { method: 'DELETE' });
  });
});
