import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { tokenStorage } from '@/shared/auth/token-storage';

import {
  ApiError,
  apiFetch,
  renewAfterUnauthorized,
  revokeSession,
  setSessionExpiredHandler,
} from './api-fetch';

const ok = (data: unknown) => Response.json({ success: true, data });
const fail = (status: number, message: string) =>
  Response.json({ success: false, message }, { status });

describe('apiFetch', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.test');
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    tokenStorage.clear();
    setSessionExpiredHandler(null);
  });

  it('백엔드 주소에 붙여 보내고, 응답에서 data만 돌려준다', async () => {
    fetchMock.mockResolvedValueOnce(ok({ name: '셀린' }));

    await expect(apiFetch('/api/v1/members/me')).resolves.toEqual({ name: '셀린' });
    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/members/me');
  });

  it('access 토큰이 있으면 Bearer 헤더를 붙이고, 본문은 JSON으로 보낸다', async () => {
    tokenStorage.save({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    fetchMock.mockResolvedValueOnce(ok(null));

    await apiFetch('/api/v1/rooms', { method: 'POST', body: { name: '독서 모임' } });

    const init = fetchMock.mock.calls[0]?.[1];
    expect(init?.headers).toMatchObject({
      Authorization: 'Bearer access-1',
      'Content-Type': 'application/json',
    });
    expect(init?.body).toBe(JSON.stringify({ name: '독서 모임' }));
  });

  it('auth: false면 토큰이 있어도 헤더를 붙이지 않는다', async () => {
    tokenStorage.save({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    fetchMock.mockResolvedValueOnce(ok(null));

    await apiFetch('/api/v1/auth/exchange', { method: 'POST', body: { code: 'c' }, auth: false });

    expect(fetchMock.mock.calls[0]?.[1]?.headers).not.toHaveProperty('Authorization');
  });

  it('실패 응답이면 상태 코드와 백엔드 메시지로 ApiError를 던진다', async () => {
    fetchMock.mockResolvedValueOnce(fail(400, '코드가 만료됐어요'));

    await expect(apiFetch('/api/v1/auth/exchange')).rejects.toEqual(
      new ApiError(400, '코드가 만료됐어요'),
    );
  });

  it('401이면 refresh 토큰으로 재발급받아 새 토큰으로 한 번 더 보낸다', async () => {
    tokenStorage.save({ accessToken: 'old', refreshToken: 'refresh-1' });
    fetchMock
      .mockResolvedValueOnce(fail(401, '만료'))
      .mockResolvedValueOnce(ok({ accessToken: 'new', refreshToken: 'refresh-2' }))
      .mockResolvedValueOnce(ok('done'));

    await expect(apiFetch('/api/v1/members/me')).resolves.toBe('done');

    expect(fetchMock.mock.calls[1]?.[0]).toBe('https://api.test/api/v1/auth/reissue');
    expect(fetchMock.mock.calls[1]?.[1]?.body).toBe(JSON.stringify({ refreshToken: 'refresh-1' }));
    expect(fetchMock.mock.calls[2]?.[1]?.headers).toMatchObject({ Authorization: 'Bearer new' });
    expect(tokenStorage.getRefreshToken()).toBe('refresh-2');
  });

  it('동시에 여러 요청이 401을 받아도 재발급은 한 번만 보낸다', async () => {
    tokenStorage.save({ accessToken: 'old', refreshToken: 'refresh-1' });
    fetchMock.mockImplementation((input) => {
      const url = String(input);
      if (url.endsWith('/reissue')) {
        return Promise.resolve(ok({ accessToken: 'new', refreshToken: 'refresh-2' }));
      }
      return Promise.resolve(
        tokenStorage.getAccessToken() === 'new' ? ok('done') : fail(401, '만료'),
      );
    });

    await Promise.all([apiFetch('/a'), apiFetch('/b')]);

    const reissueCalls = fetchMock.mock.calls.filter(([url]) => String(url).endsWith('/reissue'));
    expect(reissueCalls).toHaveLength(1);
  });

  it('재발급도 실패하면 토큰을 지우고 401 ApiError를 던진다', async () => {
    tokenStorage.save({ accessToken: 'old', refreshToken: 'refresh-1' });
    fetchMock
      .mockResolvedValueOnce(fail(401, '만료'))
      .mockResolvedValueOnce(fail(401, 'refresh 만료'));

    await expect(apiFetch('/api/v1/members/me')).rejects.toMatchObject({ status: 401 });
    expect(tokenStorage.getAccessToken()).toBeNull();
    expect(tokenStorage.getRefreshToken()).toBeNull();
  });

  it('refresh 토큰이 없으면 재발급하지 않고 401을 그대로 던진다', async () => {
    fetchMock.mockResolvedValueOnce(fail(401, '로그인 필요'));

    await expect(apiFetch('/api/v1/members/me')).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('access 토큰 없이 refresh 토큰만 남아 있으면 401을 기다리지 않고 먼저 재발급받아 보낸다', async () => {
    localStorage.setItem('omica.refreshToken', 'refresh-1');
    fetchMock
      .mockResolvedValueOnce(ok({ accessToken: 'new', refreshToken: 'refresh-2' }))
      .mockResolvedValueOnce(ok('done'));

    await expect(apiFetch('/api/v1/members/me')).resolves.toBe('done');

    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://api.test/api/v1/auth/reissue');
    expect(fetchMock.mock.calls[1]?.[1]?.headers).toMatchObject({ Authorization: 'Bearer new' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('재발급까지 실패하면 로그인이 끝났다고 알린다', async () => {
    const onExpired = vi.fn();
    setSessionExpiredHandler(onExpired);
    tokenStorage.save({ accessToken: 'old', refreshToken: 'refresh-1' });
    fetchMock
      .mockResolvedValueOnce(fail(401, '만료'))
      .mockResolvedValueOnce(fail(401, 'refresh 만료'));

    await expect(apiFetch('/api/v1/members/me')).rejects.toMatchObject({ status: 401 });
    expect(onExpired).toHaveBeenCalledOnce();
  });

  it('로그인 전 요청(auth: false)이 401이면 로그인이 끝났다고 알리지 않는다', async () => {
    const onExpired = vi.fn();
    setSessionExpiredHandler(onExpired);
    fetchMock.mockResolvedValueOnce(fail(401, '잘못된 코드'));

    await expect(
      apiFetch('/api/v1/auth/exchange', { method: 'POST', body: { code: 'c' }, auth: false }),
    ).rejects.toMatchObject({ status: 401 });
    expect(onExpired).not.toHaveBeenCalled();
  });

  it.each([
    ['서버 오류(502)', () => Promise.resolve(fail(502, 'Bad Gateway'))],
    ['네트워크 오류', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])(
    '재발급이 %s로 실패하면 토큰을 남기고 로그인 만료를 알리지 않는다',
    async (_, reissueResponse) => {
      const onExpired = vi.fn();
      setSessionExpiredHandler(onExpired);
      tokenStorage.save({ accessToken: 'old', refreshToken: 'refresh-1' });
      fetchMock.mockResolvedValueOnce(fail(401, '만료')).mockImplementationOnce(reissueResponse);

      await expect(apiFetch('/api/v1/members/me')).rejects.toMatchObject({ status: 401 });
      expect(tokenStorage.getRefreshToken()).toBe('refresh-1');
      expect(onExpired).not.toHaveBeenCalled();
    },
  );

  it('재발급이 거절됐어도 그사이 다른 탭이 새 토큰을 넣었으면 지우지 않고 새 토큰으로 다시 보낸다', async () => {
    const onExpired = vi.fn();
    setSessionExpiredHandler(onExpired);
    tokenStorage.save({ accessToken: 'old', refreshToken: 'refresh-1' });
    fetchMock
      .mockResolvedValueOnce(fail(401, '만료'))
      .mockImplementationOnce(() => {
        // 다른 탭이 같은 refresh 토큰으로 먼저 재발급받아 localStorage를 바꿔 놓았다
        tokenStorage.save({ accessToken: 'other-tab', refreshToken: 'refresh-2' });
        return Promise.resolve(fail(401, '이미 쓴 refresh 토큰'));
      })
      .mockResolvedValueOnce(ok('done'));

    await expect(apiFetch('/api/v1/members/me')).resolves.toBe('done');
    expect(fetchMock.mock.calls[2]?.[1]?.headers).toMatchObject({
      Authorization: 'Bearer other-tab',
    });
    expect(tokenStorage.getRefreshToken()).toBe('refresh-2');
    expect(onExpired).not.toHaveBeenCalled();
  });
});

describe('apiFetch 응답과 연결 처리', () => {
  const fetchMock = vi.fn<typeof fetch>();

  /** 받은 취소 신호가 끊길 때까지 응답하지 않는 fetch. 끊기면 신호의 이유로 실패한다. */
  const fetchUntilAborted: typeof fetch = (_url, init) =>
    new Promise((_resolve, reject) => {
      init?.signal?.addEventListener('abort', () => reject(init.signal?.reason));
    });

  beforeEach(() => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.test');
    vi.stubGlobal('fetch', fetchMock);
    tokenStorage.save({ accessToken: 'access-1', refreshToken: 'refresh-1' });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    tokenStorage.clear();
    setSessionExpiredHandler(null);
  });

  it('204면 본문 없이 undefined를 돌려준다', async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

    await expect(apiFetch('/api/v1/photos/p1', { method: 'DELETE' })).resolves.toBeUndefined();
  });

  it('실패 본문의 code를 ApiError에 담는다', async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(
        { success: false, code: 'ROOM_FULL', message: '미션방의 최대 인원에 도달했습니다.' },
        { status: 409 },
      ),
    );

    await expect(apiFetch('/api/v1/invites/abc/join', { method: 'POST' })).rejects.toMatchObject({
      status: 409,
      code: 'ROOM_FULL',
      message: '미션방의 최대 인원에 도달했습니다.',
    });
  });

  it('본문에 code가 없으면 UNKNOWN이다', async () => {
    fetchMock.mockResolvedValueOnce(new Response('<html>Bad Gateway</html>', { status: 502 }));

    await expect(apiFetch('/api/v1/home/board')).rejects.toMatchObject({
      status: 502,
      code: 'UNKNOWN',
    });
  });

  it('쿼리에서 undefined와 null을 빼고 주소에 붙인다', async () => {
    fetchMock.mockResolvedValueOnce(ok(null));

    await apiFetch('/api/v1/home/board', {
      query: { since: '2026-12-11T09:00:00+09:00', page: 0, sort: undefined, size: null },
    });

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      'https://api.test/api/v1/home/board?since=2026-12-11T09%3A00%3A00%2B09%3A00&page=0',
    );
  });

  it('서버에 닿지 못하면 status 0, code NETWORK_ERROR를 던진다', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await expect(apiFetch('/api/v1/home/board')).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });
  });

  it('시간 상한이 지나면 NETWORK_ERROR를 던진다', async () => {
    fetchMock.mockImplementationOnce(fetchUntilAborted);

    await expect(apiFetch('/api/v1/home/board', { timeoutMs: 10 })).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
    });
  });

  it('취소 신호를 넘겨도 시간 상한이 함께 걸린다', async () => {
    fetchMock.mockImplementationOnce(fetchUntilAborted);

    await expect(
      apiFetch('/api/v1/home/board', { signal: new AbortController().signal, timeoutMs: 10 }),
    ).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
  });

  it('호출부가 취소하면 NETWORK_ERROR가 아니라 원래 취소 에러를 던진다', async () => {
    const controller = new AbortController();
    fetchMock.mockImplementationOnce(fetchUntilAborted);

    const pending = apiFetch('/api/v1/home/board', { signal: controller.signal });
    controller.abort();

    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('본문을 받는 도중 시간 상한이 지나도 NETWORK_ERROR를 던진다', async () => {
    const response = ok({});
    response.json = () => Promise.reject(new DOMException('시간 초과', 'TimeoutError'));
    fetchMock.mockResolvedValueOnce(response);

    await expect(apiFetch('/api/v1/home/board')).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
    });
  });

  it('재발급까지 거절돼 로그인이 끝났으면 isSessionExpired인 401을 던진다', async () => {
    setSessionExpiredHandler(vi.fn());
    fetchMock
      .mockResolvedValueOnce(fail(401, '만료'))
      .mockResolvedValueOnce(fail(401, '유효하지 않은 토큰입니다.'));

    await expect(apiFetch('/api/v1/home/board')).rejects.toMatchObject({
      status: 401,
      isSessionExpired: true,
    });
  });

  it('로그인 전 요청의 401은 isSessionExpired가 아니다', async () => {
    fetchMock.mockResolvedValueOnce(fail(401, '코드가 만료됐어요'));

    await expect(
      apiFetch('/api/v1/auth/exchange', { method: 'POST', auth: false }),
    ).rejects.toMatchObject({ status: 401, isSessionExpired: false });
  });

  describe('AbortSignal.any가 없는 WebView', () => {
    const originalAny = AbortSignal.any;

    beforeEach(() => {
      Object.defineProperty(AbortSignal, 'any', { value: undefined, configurable: true });
    });

    afterEach(() => {
      Object.defineProperty(AbortSignal, 'any', { value: originalAny, configurable: true });
    });

    it('취소 신호와 시간 상한을 직접 이어 시간 상한이 지나면 NETWORK_ERROR를 던진다', async () => {
      fetchMock.mockImplementationOnce(fetchUntilAborted);

      await expect(
        apiFetch('/api/v1/home/board', { signal: new AbortController().signal, timeoutMs: 10 }),
      ).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
    });

    it('호출부가 취소하면 원래 취소 에러를 던진다', async () => {
      const controller = new AbortController();
      fetchMock.mockImplementationOnce(fetchUntilAborted);

      const pending = apiFetch('/api/v1/home/board', { signal: controller.signal });
      controller.abort();

      await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    });
  });
});

describe('renewAfterUnauthorized', () => {
  const fetchMock = vi.fn<typeof fetch>();
  const onExpired = vi.fn();

  beforeEach(() => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.test');
    vi.stubGlobal('fetch', fetchMock);
    setSessionExpiredHandler(onExpired);
    tokenStorage.save({ accessToken: 'old', refreshToken: 'refresh-1' });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    onExpired.mockReset();
    tokenStorage.clear();
    setSessionExpiredHandler(null);
  });

  it('재발급되면 새 토큰을 넣고 로그인이 끝났다고 알리지 않는다', async () => {
    fetchMock.mockResolvedValueOnce(ok({ accessToken: 'new', refreshToken: 'refresh-2' }));

    await expect(renewAfterUnauthorized()).resolves.toBe('renewed');
    expect(tokenStorage.getAccessToken()).toBe('new');
    expect(onExpired).not.toHaveBeenCalled();
  });

  it('재발급이 거절되면 로그인이 끝났다고 알린다', async () => {
    fetchMock.mockResolvedValueOnce(fail(401, 'refresh 만료'));

    await expect(renewAfterUnauthorized()).resolves.toBe('expired');
    expect(onExpired).toHaveBeenCalledOnce();
  });

  it('서버 오류로 재발급하지 못하면 토큰을 남기고 알리지 않는다', async () => {
    fetchMock.mockResolvedValueOnce(fail(503, '점검 중'));

    await expect(renewAfterUnauthorized()).resolves.toBe('unavailable');
    expect(tokenStorage.getRefreshToken()).toBe('refresh-1');
    expect(onExpired).not.toHaveBeenCalled();
  });
});

describe('revokeSession', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.test');
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    tokenStorage.clear();
  });

  it('access 토큰 없이 refresh 토큰만 본문에 담아 보낸다', () => {
    tokenStorage.save({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

    revokeSession();

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe('https://api.test/api/v1/auth/logout');
    expect(init?.method).toBe('POST');
    expect(init?.body).toBe(JSON.stringify({ refreshToken: 'refresh-1' }));
    expect(init?.headers).not.toHaveProperty('Authorization');
  });

  it('refresh 토큰이 없으면 보내지 않는다', () => {
    revokeSession();

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
