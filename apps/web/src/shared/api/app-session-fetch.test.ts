import {
  APP_SESSION_EVENT,
  APP_SESSION_USER_AGENT,
  type AppSessionRequest,
  type AppSessionResult,
} from '@mission/shared';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { tokenStorage } from '@/shared/auth/token-storage';

import { apiFetch, hasSession, revokeSession, setSessionExpiredHandler } from './api-fetch';

const ok = (data: unknown) => Response.json({ success: true, data });
const unauthorized = () => Response.json({ success: false, message: '만료' }, { status: 401 });

describe('보안 저장소가 있는 앱의 로그인', () => {
  const fetchMock = vi.fn<typeof fetch>();
  const onExpired = vi.fn();
  /** 앱이 요청마다 돌려줄 답. `null`이면 답하지 않는다 */
  const answer = vi.fn<(request: AppSessionRequest) => AppSessionResult | null>();
  let requests: AppSessionRequest[];

  const reply = (session: string, result: AppSessionResult) =>
    window.dispatchEvent(new CustomEvent(APP_SESSION_EVENT, { detail: { session, ...result } }));

  const sentTypes = () => requests.map(({ type }) => type);

  const sentHeaders = (index: number) => fetchMock.mock.calls[index]?.[1]?.headers;

  beforeEach(() => {
    requests = [];
    vi.stubEnv('VITE_API_BASE_URL', 'https://api.test');
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(
      `OmicaApp/ios ${APP_SESSION_USER_AGENT}`,
    );
    window.ReactNativeWebView = {
      postMessage: (message) => {
        const request = JSON.parse(message) as AppSessionRequest;
        requests.push(request);
        const result = answer(request);
        if (result && request.type !== 'session-end') {
          queueMicrotask(() => reply(request.session, result));
        }
      },
    };
    answer.mockImplementation(({ type }) =>
      type === 'session-save' ? { type: 'saved' } : { type: 'renewed', accessToken: 'new' },
    );
    setSessionExpiredHandler(onExpired);
  });

  afterEach(() => {
    revokeSession();
    tokenStorage.clear();
    setSessionExpiredHandler(null);
    delete window.ReactNativeWebView;
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    fetchMock.mockReset();
    onExpired.mockReset();
    answer.mockReset();
  });

  it('페이지를 새로 열어 access 토큰이 없으면 앱에서 먼저 받아 보낸다', async () => {
    fetchMock.mockResolvedValueOnce(ok('done'));

    await expect(apiFetch('/api/v1/members/me')).resolves.toBe('done');

    expect(sentTypes()).toEqual(['session-renew']);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sentHeaders(0)).toMatchObject({ Authorization: 'Bearer new' });
    expect(localStorage.length).toBe(0);
  });

  it('401이면 백엔드가 아니라 앱에 재발급을 맡기고 다시 보낸다', async () => {
    tokenStorage.save({ accessToken: 'old', refreshToken: 'refresh-1' });
    fetchMock.mockResolvedValueOnce(unauthorized()).mockResolvedValueOnce(ok('done'));

    await expect(apiFetch('/api/v1/members/me')).resolves.toBe('done');

    expect(sentTypes()).toEqual(['session-save', 'session-renew']);
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'https://api.test/api/v1/members/me',
      'https://api.test/api/v1/members/me',
    ]);
    expect(sentHeaders(1)).toMatchObject({ Authorization: 'Bearer new' });
  });

  it('동시에 여러 요청이 와도 앱에는 한 번만 요청한다', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(ok('done')));

    await Promise.all([apiFetch('/a'), apiFetch('/b')]);

    expect(sentTypes()).toEqual(['session-renew']);
  });

  it('앱이 다시 로그인해야 한다고 하면 로그인이 끝났다고 알린다', async () => {
    tokenStorage.save({ accessToken: 'old', refreshToken: 'refresh-1' });
    answer.mockReturnValue({ type: 'expired' });
    fetchMock.mockResolvedValueOnce(unauthorized());

    await expect(apiFetch('/api/v1/members/me')).rejects.toMatchObject({ isSessionExpired: true });

    expect(tokenStorage.getAccessToken()).toBeNull();
    expect(onExpired).toHaveBeenCalledOnce();
  });

  it('앱이 지금은 알 수 없다고 하면 로그인이 끝났다고 알리지 않는다', async () => {
    tokenStorage.save({ accessToken: 'old', refreshToken: 'refresh-1' });
    answer.mockReturnValue({ type: 'unavailable' });
    fetchMock.mockResolvedValueOnce(unauthorized());

    await expect(apiFetch('/api/v1/members/me')).rejects.toMatchObject({
      isSessionExpired: false,
    });

    expect(onExpired).not.toHaveBeenCalled();
  });

  it('이전 앱이 남긴 refresh 토큰은 앱이 저장했다고 답한 뒤에 지우고 재발급받는다', async () => {
    localStorage.setItem('omica.accessToken', 'old');
    localStorage.setItem('omica.refreshToken', 'refresh-1');

    await expect(hasSession()).resolves.toBe(true);

    expect(requests[0]).toMatchObject({ type: 'session-save', refreshToken: 'refresh-1' });
    expect(sentTypes()).toEqual(['session-save', 'session-renew']);
    expect(localStorage.length).toBe(0);
    expect(tokenStorage.getAccessToken()).toBe('new');
  });

  it('앱이 옮긴 토큰을 저장하지 못하면 지우지 않고 남겨 둔다', async () => {
    localStorage.setItem('omica.refreshToken', 'refresh-1');
    answer.mockReturnValue({ type: 'failed' });

    await expect(hasSession()).resolves.toBe(true);

    expect(sentTypes()).toEqual(['session-save']);
    expect(localStorage.getItem('omica.refreshToken')).toBe('refresh-1');
  });

  it('앱에 맡긴 로그인이 없으면 이어 쓸 로그인이 없고, 만료 안내도 띄우지 않는다', async () => {
    answer.mockReturnValue({ type: 'expired' });

    await expect(hasSession()).resolves.toBe(false);

    expect(onExpired).not.toHaveBeenCalled();
  });

  it('앱이 답하지 않으면 기다리다 그만두고 로그인을 지우지 않는다', async () => {
    vi.useFakeTimers();
    answer.mockReturnValue(null);

    const pending = hasSession();
    await vi.advanceTimersByTimeAsync(15_000);

    await expect(pending).resolves.toBe(true);
  });

  it('로그아웃하면 앱에 알리고, 늦게 온 재발급 결과는 버린다', async () => {
    answer.mockReturnValue(null);
    const pending = hasSession();
    const renewal = requests[0] as Extract<AppSessionRequest, { type: 'session-renew' }>;

    revokeSession();
    tokenStorage.clear();
    reply(renewal.session, { type: 'renewed', accessToken: 'late' });
    await pending;

    expect(sentTypes()).toEqual(['session-renew', 'session-end']);
    expect(tokenStorage.getAccessToken()).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('재발급을 기다리는 동안 새로 로그인하면 지난 로그인의 결과로 덮어쓰지 않는다', async () => {
    answer.mockReturnValue(null);
    const pending = hasSession();
    const renewal = requests[0] as Extract<AppSessionRequest, { type: 'session-renew' }>;

    tokenStorage.save({ accessToken: 'login', refreshToken: 'refresh-2' });
    reply(renewal.session, { type: 'renewed', accessToken: 'late' });
    await pending;

    expect(tokenStorage.getAccessToken()).toBe('login');
  });
});
