import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { tokenStorage } from '@/shared/auth/token-storage';

import { ApiError, apiFetch, setSessionExpiredHandler } from './api-fetch';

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
