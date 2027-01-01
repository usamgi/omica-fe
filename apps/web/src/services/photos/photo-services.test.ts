import { afterEach, describe, expect, it, vi } from 'vitest';

import { apiFetch } from '@/shared/api/api-fetch';

import { servCreateReaction, servDeleteReaction, servMoveReaction } from './photo-services';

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
    const body = { emoji: '🔥', posX: 0.5, posY: 0.25, rotation: -5 };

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
