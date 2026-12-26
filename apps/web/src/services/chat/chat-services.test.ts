import { afterEach, describe, expect, it, vi } from 'vitest';

import { apiFetch } from '@/shared/api/api-fetch';

import { servFetchChatMessages, servSendChatMessage } from './chat-services';
import type { ChatCursor } from './chat-types';

vi.mock('@/shared/api/api-fetch', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/shared/api/api-fetch')>()),
  apiFetch: vi.fn(),
}));

afterEach(() => {
  vi.mocked(apiFetch).mockReset();
});

const MESSAGES = '/api/v1/rooms/room-1/chat/messages';

describe('그룹 채팅 읽기', () => {
  it.each<[string, ChatCursor, string]>([
    ['커서가 없으면 읽던 곳부터', {}, MESSAGES],
    ['위로 올리면 beforeId', { beforeId: 10 }, `${MESSAGES}?beforeId=10`],
    ['새 메시지는 afterId', { afterId: 60 }, `${MESSAGES}?afterId=60`],
    ['사진의 대화는 roomPhotoId', { roomPhotoId: 55 }, `${MESSAGES}?roomPhotoId=55`],
  ])('%s로 읽는다', async (_, cursor, url) => {
    await servFetchChatMessages('room-1', cursor);

    expect(apiFetch).toHaveBeenCalledWith(url, { signal: undefined });
  });
});

describe('그룹 채팅 보내기', () => {
  it('사진에 다는 답글은 사진 id를 함께 보낸다', async () => {
    await servSendChatMessage('room-1', '예쁘다', 'photo-1');

    expect(apiFetch).toHaveBeenCalledWith(MESSAGES, {
      method: 'POST',
      body: { content: '예쁘다', photoId: 'photo-1' },
    });
  });
});
