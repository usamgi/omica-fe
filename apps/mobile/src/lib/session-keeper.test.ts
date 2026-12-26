import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createSessionKeeper, type RefreshTokenStore } from './session-keeper';

const ok = (accessToken: string, refreshToken: string) =>
  Response.json({ success: true, data: { accessToken, refreshToken } });

describe('createSessionKeeper', () => {
  const fetchMock = vi.fn<typeof fetch>();
  let stored: string | null;
  let store: RefreshTokenStore;

  const createKeeper = () => createSessionKeeper({ store, apiBaseUrl: 'https://api.test' });

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    stored = 'refresh-1';
    store = {
      read: () => Promise.resolve(stored),
      write: async (refreshToken) => {
        stored = refreshToken;
      },
      remove: async () => {
        stored = null;
      },
    };
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('재발급받으면 새 refresh 토큰을 저장하고 access 토큰만 돌려준다', async () => {
    fetchMock.mockResolvedValueOnce(ok('access-2', 'refresh-2'));

    await expect(createKeeper().renew()).resolves.toEqual({
      type: 'renewed',
      accessToken: 'access-2',
    });

    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/auth/reissue');
    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe('{"refreshToken":"refresh-1"}');
    expect(stored).toBe('refresh-2');
  });

  it('저장한 토큰이 없으면 서버에 묻지 않고 expired다', async () => {
    stored = null;

    await expect(createKeeper().renew()).resolves.toEqual({ type: 'expired' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([400, 401])('서버가 %d로 거절하면 토큰을 지우고 expired다', async (status) => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status }));

    await expect(createKeeper().renew()).resolves.toEqual({ type: 'expired' });
    expect(stored).toBeNull();
  });

  it.each([
    ['요청 제한', () => Promise.resolve(new Response(null, { status: 429 }))],
    ['서버 오류', () => Promise.resolve(new Response(null, { status: 503 }))],
    ['모양이 다른 응답', () => Promise.resolve(Response.json({ success: true }))],
    ['네트워크 오류', () => Promise.reject(new TypeError('Network request failed'))],
  ])('%s면 토큰을 남기고 unavailable이다', async (_, response) => {
    fetchMock.mockImplementationOnce(response);

    await expect(createKeeper().renew()).resolves.toEqual({ type: 'unavailable' });
    expect(stored).toBe('refresh-1');
  });

  it('서버가 답하지 않으면 끊고 unavailable이다', async () => {
    vi.useFakeTimers();
    fetchMock.mockImplementationOnce(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    );

    const pending = createKeeper().renew();
    await vi.advanceTimersByTimeAsync(10_000);

    await expect(pending).resolves.toEqual({ type: 'unavailable' });
  });

  it('저장소를 읽지 못하면 다시 로그인하라고 하지 않고 unavailable이다', async () => {
    store.read = () => Promise.reject(new Error('잠김'));

    await expect(createKeeper().renew()).resolves.toEqual({ type: 'unavailable' });
  });

  it('저장하면 saved, 저장하지 못하면 failed다', async () => {
    await expect(createKeeper().save('refresh-9')).resolves.toEqual({ type: 'saved' });
    expect(stored).toBe('refresh-9');

    store.write = () => Promise.reject(new Error('저장 실패'));
    await expect(createKeeper().save('refresh-10')).resolves.toEqual({ type: 'failed' });
  });

  it('재발급하는 도중에 로그아웃하면 새 토큰까지 지우고 그 토큰으로 서버의 로그인을 끊는다', async () => {
    let finishReissue: (response: Response) => void = () => {};
    fetchMock
      .mockReturnValueOnce(new Promise((resolve) => (finishReissue = resolve)))
      .mockResolvedValueOnce(new Response(null, { status: 204 }));
    const keeper = createKeeper();

    const renewing = keeper.renew();
    const ending = keeper.end();
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    finishReissue(ok('access-2', 'refresh-2'));
    await Promise.all([renewing, ending]);

    expect(stored).toBeNull();
    expect(fetchMock.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/auth/logout');
    expect(fetchMock.mock.calls[1]?.[1]?.body).toBe('{"refreshToken":"refresh-2"}');
  });

  it('푸시 토큰이 있으면 로그아웃할 때 함께 보내 이 기기의 푸시 등록도 지우게 한다', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
    const keeper = createSessionKeeper({
      store,
      apiBaseUrl: 'https://api.test',
      readPushToken: () => Promise.resolve('fcm-1'),
    });

    await keeper.end();

    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe(
      '{"refreshToken":"refresh-1","fcmToken":"fcm-1"}',
    );
    expect(stored).toBeNull();
  });

  it('푸시 토큰을 읽지 못해도 로그아웃은 보낸다', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
    const keeper = createSessionKeeper({
      store,
      apiBaseUrl: 'https://api.test',
      readPushToken: () => Promise.reject(new Error('토큰을 받지 못함')),
    });

    await keeper.end();

    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe('{"refreshToken":"refresh-1"}');
    expect(stored).toBeNull();
  });

  it('로그아웃 응답을 기다리지 않고 다음 로그인을 저장한다', async () => {
    fetchMock.mockReturnValueOnce(new Promise(() => {}));
    const keeper = createKeeper();

    void keeper.end();
    await keeper.save('refresh-9');

    expect(stored).toBe('refresh-9');
  });
});
