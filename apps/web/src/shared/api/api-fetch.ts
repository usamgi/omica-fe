import {
  endAppSession,
  hasAppSession,
  moveToAppSession,
  renewAppSession,
} from '@/shared/auth/app-session';
import { tokenStorage, type AuthTokens } from '@/shared/auth/token-storage';

import type { ApiErrorCode } from './api-error-code';

/** 응답을 기다리는 상한. 서버가 응답을 붙들고 있으면 화면이 "보내는 중"에서 멈춥니다. */
const REQUEST_TIMEOUT_MS = 10_000;

/** 삭제 API가 본문 없이 돌려주는 성공 */
const NO_CONTENT_STATUS = 204;

/** 백엔드가 모든 응답을 감싸는 모양 */
interface ApiResponse<T> {
  success: boolean;
  data: T;
  code?: string;
  message?: string;
}

interface ApiErrorDetail {
  /** 백엔드가 준 코드. 서버에 닿지 못했으면 `NETWORK_ERROR`, 본문에 코드가 없으면 `UNKNOWN` */
  code?: ApiErrorCode;
  /** 재발급까지 거절돼 로그인이 끝났다고 알린 401이면 `true`. 그때는 로그인으로 보내는 쪽이 안내하므로 실패 토스트를 또 띄우지 않습니다. */
  isSessionExpired?: boolean;
}

/** 백엔드가 실패로 응답했을 때 던집니다. `status`는 HTTP 상태 코드이고, 서버에 닿지 못했으면 0입니다. 실패를 가를 때는 `code`를 봅니다. */
export class ApiError extends Error {
  readonly code: ApiErrorCode;
  readonly isSessionExpired: boolean;

  constructor(
    readonly status: number,
    message: string,
    { code = 'UNKNOWN', isSessionExpired = false }: ApiErrorDetail = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.isSessionExpired = isSessionExpired;
  }
}

interface ApiFetchOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** JSON으로 보낼 본문 */
  body?: unknown;
  /** `false`면 access 토큰을 붙이지 않고, 401이어도 재발급하지 않습니다. 로그인 전 요청에 씁니다. */
  auth?: boolean;
  /** 값이 `undefined`나 `null`인 것은 빼고 쿼리 문자열로 만듭니다. */
  query?: Record<string, string | number | boolean | null | undefined>;
  /** 화면을 떠나면 끊는 신호. TanStack Query의 `queryFn`이 받은 `signal`을 넘깁니다. */
  signal?: AbortSignal;
  /** 응답을 기다리는 상한(ms). 기본 10초 */
  timeoutMs?: number;
}

function apiUrl(path: string, query: ApiFetchOptions['query']) {
  const params = new URLSearchParams();
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null) params.append(key, String(value));
  });
  const queryString = params.toString();

  return `${import.meta.env.VITE_API_BASE_URL}${path}${queryString ? `?${queryString}` : ''}`;
}

/** 호출부의 취소와 시간 상한 중 먼저 오는 쪽으로 끊습니다. iOS 17.4 이전 WebView에는 `AbortSignal.any`가 없어 직접 잇습니다. */
export function withTimeout(signal: AbortSignal | undefined, timeoutMs: number) {
  const timeout = AbortSignal.timeout(timeoutMs);
  if (!signal) return timeout;
  if (typeof AbortSignal.any === 'function') return AbortSignal.any([signal, timeout]);

  const controller = new AbortController();
  [signal, timeout].forEach((source) => {
    if (source.aborted) controller.abort(source.reason);
    source.addEventListener('abort', () => controller.abort(source.reason), { once: true });
  });

  return controller.signal;
}

/** 호출부가 취소했으면 원래 에러를, 그 밖(연결 실패, 시간 상한)이면 `NETWORK_ERROR`를 돌려줍니다. */
export function toNetworkError(error: unknown, signal: AbortSignal | undefined) {
  return signal?.aborted ? error : new ApiError(0, '', { code: 'NETWORK_ERROR' });
}

function isAbortError(error: unknown) {
  return (
    error instanceof DOMException && (error.name === 'AbortError' || error.name === 'TimeoutError')
  );
}

async function send(path: string, options: ApiFetchOptions) {
  const { method = 'GET', body, auth = true, query, signal } = options;
  const url = apiUrl(path, query);
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const accessToken = auth ? tokenStorage.getAccessToken() : null;
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  try {
    return await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: withTimeout(signal, options.timeoutMs ?? REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    throw toNetworkError(error, signal);
  }
}

/** 본문이 JSON이 아니면(게이트웨이의 HTML 오류) `null`입니다. 본문을 받는 도중 끊기면 `send`와 같은 규칙으로 던집니다. */
async function readJson(response: Response, signal: AbortSignal | undefined): Promise<unknown> {
  try {
    return await response.json();
  } catch (error) {
    if (isAbortError(error)) throw toNetworkError(error, signal);
    return null;
  }
}

interface ReadOptions {
  signal?: AbortSignal;
  isSessionExpired?: boolean;
}

async function readData<T>(
  response: Response,
  { signal, isSessionExpired }: ReadOptions = {},
): Promise<T> {
  if (response.status === NO_CONTENT_STATUS) return undefined as T;

  const json = (await readJson(response, signal)) as ApiResponse<T> | null;
  if (!response.ok || !json?.success) {
    const code = typeof json?.code === 'string' ? (json.code as ApiErrorCode) : 'UNKNOWN';
    throw new ApiError(response.status, json?.message ?? '요청에 실패했어요', {
      code,
      isSessionExpired,
    });
  }
  return json.data;
}

/** 재발급 결과. `renewed` 새 토큰을 받음, `expired` 다시 로그인해야 함, `unavailable` 네트워크·서버 오류로 지금은 알 수 없음 */
export type ReissueResult = 'renewed' | 'expired' | 'unavailable';

let reissuing: Promise<ReissueResult> | null = null;
let onSessionExpired: (() => void) | null = null;

/** 재발급까지 실패해 다시 로그인해야 할 때 부를 함수를 정합니다. 앱에 하나만 둡니다(`SessionExpiredRedirect`). */
export function setSessionExpiredHandler(handler: (() => void) | null) {
  onSessionExpired = handler;
}

/** 앱에 맡긴 refresh 토큰으로 새 access 토큰을 받습니다. 이전 앱이 웹에 남긴 토큰이 있으면 먼저 앱으로 옮깁니다. */
async function renewFromApp(): Promise<ReissueResult> {
  const leftover = tokenStorage.getRefreshToken();
  if (leftover) {
    if (!(await moveToAppSession(leftover))) return 'unavailable';
    tokenStorage.clear();
  }

  const reply = await renewAppSession();
  if (reply?.type === 'renewed') {
    tokenStorage.setAppAccessToken(reply.accessToken);
    return 'renewed';
  }
  if (reply?.type === 'expired') {
    tokenStorage.clear();
    return 'expired';
  }
  return 'unavailable';
}

/**
 * 웹에 있는 refresh 토큰으로 새 토큰을 받아 보관함에 넣습니다.
 *
 * @remarks
 * 보관함은 백엔드가 refresh 토큰을 거절(400, 401)했을 때만 비웁니다. 네트워크·서버 오류로 지우면 아직 쓸 수 있는 토큰을 잃습니다.
 * 그사이 다른 탭이 새 토큰을 넣었으면 지우지 않고 그 토큰을 씁니다. 탭들이 localStorage를 함께 쓰기 때문입니다.
 */
async function reissueFromServer(): Promise<ReissueResult> {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return 'expired';
  try {
    const response = await send('/api/v1/auth/reissue', {
      method: 'POST',
      body: { refreshToken },
      auth: false,
    });
    tokenStorage.save(await readData<AuthTokens>(response));
    return 'renewed';
  } catch (error) {
    if (tokenStorage.getRefreshToken() !== refreshToken) return 'renewed';
    if (!(error instanceof ApiError) || error.code === 'NETWORK_ERROR' || error.status >= 500) {
      return 'unavailable';
    }
    tokenStorage.clear();
    return 'expired';
  }
}

/** 새 토큰을 받습니다. 여러 요청이 한꺼번에 401을 받아도 재발급은 한 번만 보냅니다. */
function reissueTokens() {
  reissuing ??= (hasAppSession() ? renewFromApp() : reissueFromServer()).finally(() => {
    reissuing = null;
  });
  return reissuing;
}

/**
 * @description 이어서 쓸 로그인이 있는지 봅니다. 앱을 열었을 때 갈 화면을 정하는 데 씁니다.
 *
 * @remarks
 * 앱에서는 토큰이 보안 저장소에 있어 앱에 물어봅니다. 네트워크 오류로 알 수 없으면 `true`입니다.
 */
export async function hasSession() {
  if (!hasAppSession()) {
    return Boolean(tokenStorage.getAccessToken() ?? tokenStorage.getRefreshToken());
  }
  return tokenStorage.getAccessToken() !== null || (await reissueTokens()) !== 'expired';
}

/**
 * 서버에서 이 기기의 로그인을 끊습니다. 보관함의 refresh 토큰을 읽어 보내므로 보관함을 비우기 전에 부릅니다.
 *
 * @remarks
 * 실패해도 알리지 않습니다. 기기의 토큰은 호출부가 지우므로 사용자는 그대로 로그아웃됩니다.
 */
export function revokeSession() {
  if (hasAppSession()) endAppSession();
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return;
  send('/api/v1/auth/logout', {
    method: 'POST',
    body: { refreshToken },
    auth: false,
  }).catch(() => undefined);
}

/**
 * 401을 받은 요청이 부릅니다. 재발급하고, 로그인이 끝났으면 `setSessionExpiredHandler`로 정한 함수까지 부릅니다.
 *
 * @remarks
 * `apiFetch`를 거치지 않는 연결(홈 실시간 SSE)도 같은 처리를 받으려고 내보냅니다.
 */
export async function renewAfterUnauthorized(): Promise<ReissueResult> {
  const result = await reissueTokens();
  if (result === 'expired') onSessionExpired?.();
  return result;
}

/**
 * 백엔드 API를 부르고 응답의 `data`를 돌려줍니다. 실패하면 `ApiError`를 던집니다.
 *
 * @remarks
 * access 토큰이 없고 refresh 토큰만 남아 있거나 앱에 맡겨 두었으면 먼저 재발급받고 보냅니다.
 * 401이 오면 한 번 재발급하고 다시 보내고, 백엔드가 재발급을 거절하면 `setSessionExpiredHandler`로 정한 함수를 부릅니다.
 * 네트워크·서버 오류로 재발급하지 못하면 토큰을 남긴 채 401 `ApiError`만 던집니다.
 * 삭제처럼 본문 없는 204는 `undefined`를 돌려줍니다. 서버에 닿지 못했거나 시간 상한(기본 10초)이 지나면 `code`가 `NETWORK_ERROR`이고, `signal`로 취소하면 원래 취소 에러를 그대로 던집니다.
 */
export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const needsAuth = options.auth !== false;
  const canReissue = hasAppSession() || tokenStorage.getRefreshToken() !== null;
  if (needsAuth && !tokenStorage.getAccessToken() && canReissue) {
    await reissueTokens();
  }

  let response = await send(path, options);
  let isSessionExpired = false;
  if (response.status === 401 && needsAuth) {
    const result = await renewAfterUnauthorized();
    if (result === 'renewed') {
      response = await send(path, options);
    } else if (result === 'expired') {
      isSessionExpired = true;
    }
  }
  return readData<T>(response, { signal: options.signal, isSessionExpired });
}
