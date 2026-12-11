import { tokenStorage, type AuthTokens } from '@/shared/auth/token-storage';

/** 백엔드가 모든 응답을 감싸는 모양 */
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

/** 백엔드가 실패로 응답했을 때 던집니다. `status`는 HTTP 상태 코드입니다. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface ApiFetchOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  /** JSON으로 보낼 본문 */
  body?: unknown;
  /** `false`면 access 토큰을 붙이지 않고, 401이어도 재발급하지 않습니다. 로그인 전 요청에 씁니다. */
  auth?: boolean;
}

function send(path: string, { method = 'GET', body, auth = true }: ApiFetchOptions) {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const accessToken = auth ? tokenStorage.getAccessToken() : null;
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

  return fetch(`${import.meta.env.VITE_API_BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

async function readData<T>(response: Response): Promise<T> {
  const json = (await response.json().catch(() => null)) as ApiResponse<T> | null;
  if (!response.ok || !json?.success) {
    throw new ApiError(response.status, json?.message ?? '요청에 실패했어요');
  }
  return json.data;
}

/** 재발급 결과. `renewed` 새 토큰을 받음, `expired` 다시 로그인해야 함, `unavailable` 네트워크·서버 오류로 지금은 알 수 없음 */
type ReissueResult = 'renewed' | 'expired' | 'unavailable';

let reissuing: Promise<ReissueResult> | null = null;
let onSessionExpired: (() => void) | null = null;

/** 재발급까지 실패해 다시 로그인해야 할 때 부를 함수를 정합니다. 앱에 하나만 둡니다(`SessionExpiredRedirect`). */
export function setSessionExpiredHandler(handler: (() => void) | null) {
  onSessionExpired = handler;
}

/**
 * refresh 토큰으로 새 토큰을 받아 보관함에 넣습니다.
 *
 * @remarks
 * 여러 요청이 한꺼번에 401을 받아도 재발급은 한 번만 보냅니다.
 * 보관함은 백엔드가 refresh 토큰을 거절(400, 401)했을 때만 비웁니다. 네트워크·서버 오류로 지우면 아직 쓸 수 있는 토큰을 잃습니다.
 * 그사이 다른 탭이 새 토큰을 넣었으면 지우지 않고 그 토큰을 씁니다. 탭들이 localStorage를 함께 쓰기 때문입니다.
 */
function reissueTokens() {
  reissuing ??= (async (): Promise<ReissueResult> => {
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
      if (!(error instanceof ApiError) || error.status >= 500) return 'unavailable';
      tokenStorage.clear();
      return 'expired';
    }
  })().finally(() => {
    reissuing = null;
  });
  return reissuing;
}

/**
 * 백엔드 API를 부르고 응답의 `data`를 돌려줍니다. 실패하면 `ApiError`를 던집니다.
 *
 * @remarks
 * access 토큰이 없고 refresh 토큰만 남아 있으면 먼저 재발급받고 보냅니다.
 * 401이 오면 한 번 재발급하고 다시 보내고, 백엔드가 재발급을 거절하면 `setSessionExpiredHandler`로 정한 함수를 부릅니다.
 * 네트워크·서버 오류로 재발급하지 못하면 토큰을 남긴 채 401 `ApiError`만 던집니다.
 */
export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const needsAuth = options.auth !== false;
  if (needsAuth && !tokenStorage.getAccessToken() && tokenStorage.getRefreshToken()) {
    await reissueTokens();
  }

  let response = await send(path, options);
  if (response.status === 401 && needsAuth) {
    const result = await reissueTokens();
    if (result === 'renewed') {
      response = await send(path, options);
    } else if (result === 'expired') {
      onSessionExpired?.();
    }
  }
  return readData<T>(response);
}
