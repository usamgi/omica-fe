import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renewAfterUnauthorized } from '@/shared/api/api-fetch';
import { tokenStorage } from '@/shared/auth/token-storage';

import { connectHomeStream } from './home-stream';

vi.mock('@/shared/api/api-fetch', () => ({ renewAfterUnauthorized: vi.fn() }));

const fetchMock = vi.fn<typeof fetch>();

/** 보낸 뒤 바로 닫히는 실시간 응답 */
function streamResponse(text = '') {
  return new Response(text, { headers: { 'content-type': 'text/event-stream' } });
}

function authorizationOf(call: number) {
  const init = fetchMock.mock.calls[call]?.[1];

  return new Headers(init?.headers).get('Authorization');
}

function connect() {
  const controller = new AbortController();
  const onNewPhoto = vi.fn();
  const onPhotoRemoved = vi.fn();
  const onPhotoInteraction = vi.fn();
  const onOpenChange = vi.fn();
  const done = connectHomeStream({
    onNewPhoto,
    onPhotoRemoved,
    onPhotoInteraction,
    onOpenChange,
    signal: controller.signal,
  });

  return { controller, onNewPhoto, onPhotoRemoved, onPhotoInteraction, onOpenChange, done };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv('VITE_API_BASE_URL', 'https://api.test');
  vi.stubGlobal('fetch', fetchMock);
  tokenStorage.save({ accessToken: 'access-1', refreshToken: 'refresh-1' });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
  tokenStorage.clear();
});

describe('connectHomeStream', () => {
  it('new-photo 신호만 넘기고 connected와 ping은 넘기지 않는다', async () => {
    fetchMock.mockResolvedValue(
      streamResponse('event: connected\ndata: ok\n\n:ping\n\nevent: new-photo\ndata: {}\n\n'),
    );
    const { controller, onNewPhoto, onOpenChange } = connect();

    await vi.advanceTimersByTimeAsync(0);
    controller.abort();

    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/home/stream');
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(onNewPhoto).toHaveBeenCalledOnce();
  });

  it('친구가 사진을 지우면 알리고, 다시 올려 바뀐 것은 알리지 않는다', async () => {
    fetchMock.mockResolvedValue(
      streamResponse(
        'event: photo-removed\ndata: {"photoId":"p1","reason":"REPLACED"}\n\n' +
          'event: photo-removed\ndata: {"photoId":"p2","reason":"DELETED"}\n\n',
      ),
    );
    const { controller, onPhotoRemoved, onNewPhoto } = connect();

    await vi.advanceTimersByTimeAsync(0);
    controller.abort();

    expect(onPhotoRemoved).toHaveBeenCalledOnce();
    expect(onNewPhoto).not.toHaveBeenCalled();
  });

  it('신호가 온 그룹 id를 넘기고, 읽지 못하면 null을 넘긴다', async () => {
    fetchMock.mockResolvedValue(
      streamResponse(
        'event: new-photo\ndata: {"roomId":"r-1","photoId":"p1"}\n\n' +
          'event: photo-removed\ndata: {"roomId":"r-2","reason":"DELETED"}\n\n' +
          'event: new-photo\ndata: not-json\n\n',
      ),
    );
    const { controller, onNewPhoto, onPhotoRemoved } = connect();

    await vi.advanceTimersByTimeAsync(0);
    controller.abort();

    expect(onNewPhoto.mock.calls).toEqual([['r-1'], [null]]);
    expect(onPhotoRemoved).toHaveBeenCalledExactlyOnceWith('r-2');
  });

  it('지운 신호의 내용을 읽지 못하면 지운 것으로 본다', async () => {
    fetchMock.mockResolvedValue(streamResponse('event: photo-removed\ndata: not-json\n\n'));
    const { controller, onPhotoRemoved } = connect();

    await vi.advanceTimersByTimeAsync(0);
    controller.abort();

    expect(onPhotoRemoved).toHaveBeenCalledExactlyOnceWith(null);
  });

  it('친구가 이모티콘이나 답글을 남기면 어느 사진인지 넘기고, 사진을 알 수 없으면 넘기지 않는다', async () => {
    fetchMock.mockResolvedValue(
      streamResponse(
        'event: photo-interaction\ndata: {"roomId":"r-1","roomPhotoId":3,"photoId":"p1","kind":"REACTION"}\n\n' +
          'event: photo-interaction\ndata: {"roomId":"r-1","roomPhotoId":3,"photoId":"p1","kind":"REPLY"}\n\n' +
          'event: photo-interaction\ndata: not-json\n\n',
      ),
    );
    const { controller, onPhotoInteraction } = connect();

    await vi.advanceTimersByTimeAsync(0);
    controller.abort();

    expect(onPhotoInteraction.mock.calls).toEqual([
      [{ roomId: 'r-1', photoId: 'p1', kind: 'REACTION' }],
      [{ roomId: 'r-1', photoId: 'p1', kind: 'REPLY' }],
    ]);
  });

  it('서버가 닫으면 다시 연결하고, 그때의 토큰을 붙인다', async () => {
    fetchMock.mockResolvedValue(streamResponse());
    const { controller, onOpenChange } = connect();

    await vi.advanceTimersByTimeAsync(0);
    tokenStorage.save({ accessToken: 'access-2', refreshToken: 'refresh-1' });
    await vi.advanceTimersByTimeAsync(1_000);
    controller.abort();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(authorizationOf(0)).toBe('Bearer access-1');
    expect(authorizationOf(1)).toBe('Bearer access-2');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('401이면 재발급한 뒤 다시 연결한다', async () => {
    vi.mocked(renewAfterUnauthorized).mockResolvedValue('renewed');
    fetchMock
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValue(streamResponse());
    const { controller } = connect();

    await vi.advanceTimersByTimeAsync(1_000);
    controller.abort();

    expect(renewAfterUnauthorized).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('로그인이 끝났으면 다시 연결하지 않고 끝난다', async () => {
    vi.mocked(renewAfterUnauthorized).mockResolvedValue('expired');
    fetchMock.mockResolvedValue(new Response(null, { status: 401 }));
    const { done } = connect();

    await vi.advanceTimersByTimeAsync(60_000);

    await expect(done).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it('연결이 계속 실패하면 1초, 5초, 30초 간격으로 다시 연결한다', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    const { controller } = connect();

    await vi.advanceTimersByTimeAsync(0);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1_000);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    await vi.advanceTimersByTimeAsync(4_999);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetchMock).toHaveBeenCalledTimes(3);

    await vi.advanceTimersByTimeAsync(30_000);
    expect(fetchMock).toHaveBeenCalledTimes(4);
    await vi.advanceTimersByTimeAsync(30_000);
    expect(fetchMock).toHaveBeenCalledTimes(5);

    controller.abort();
  });

  it('연결에 성공하면 다시 연결 간격을 처음부터 센다', async () => {
    fetchMock
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(streamResponse())
      .mockRejectedValue(new TypeError('Failed to fetch'));
    const { controller } = connect();

    await vi.advanceTimersByTimeAsync(6_000);
    expect(fetchMock).toHaveBeenCalledTimes(3);

    await vi.advanceTimersByTimeAsync(1_000);
    expect(fetchMock).toHaveBeenCalledTimes(4);

    controller.abort();
  });
});
