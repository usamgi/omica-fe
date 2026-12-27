import type { AppSessionResult } from '@mission/shared';

const REQUEST_TIMEOUT_MS = 10_000;

/** 백엔드가 리프레시 토큰을 거절하는 상태 코드. 요청 제한(429) 같은 다른 실패에 토큰을 지우면 아직 쓸 수 있는 로그인을 잃습니다. */
const REJECTED_STATUSES = [400, 401];

/** 리프레시 토큰을 두는 곳. 읽거나 쓰지 못하면 던집니다. */
export interface RefreshTokenStore {
  read: () => Promise<string | null>;
  write: (refreshToken: string) => Promise<void>;
  remove: () => Promise<void>;
}

interface SessionKeeperOptions {
  store: RefreshTokenStore;
  apiBaseUrl: string;
  /** 이 기기의 푸시 토큰. 로그아웃할 때 함께 보내 서버가 이 기기의 푸시 등록도 지우게 합니다. 없으면 `null`입니다. */
  readPushToken?: () => Promise<string | null>;
}

/** 재발급 응답에서 토큰을 꺼냅니다. 모양이 다르면 던집니다. */
async function readTokens(response: Response) {
  const { data } = (await response.json()) as { data?: Record<string, unknown> };
  if (typeof data?.accessToken !== 'string' || typeof data.refreshToken !== 'string') {
    throw new Error('재발급 응답에 토큰이 없다');
  }
  return { accessToken: data.accessToken, refreshToken: data.refreshToken };
}

/**
 * @description 리프레시 토큰을 보관하고, 재발급과 로그아웃을 백엔드에 요청합니다.
 *
 * @remarks
 * 요청을 받은 순서대로 하나씩 처리합니다. 리프레시 토큰은 재발급할 때마다 바뀌어서, 재발급하는 도중에 로그아웃하면 지운 토큰이 다시 저장될 수 있습니다.
 * @internal
 */
export function createSessionKeeper({
  store,
  apiBaseUrl,
  readPushToken = () => Promise.resolve(null),
}: SessionKeeperOptions) {
  let lastTask: Promise<unknown> = Promise.resolve();

  function runInOrder<T>(task: () => Promise<T>): Promise<T> {
    const result = lastTask.then(task);
    lastTask = result.catch(() => undefined);
    return result;
  }

  async function post(path: string, body: Record<string, string>) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      return await fetch(`${apiBaseUrl}${path}`, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  async function saveToken(refreshToken: string): Promise<AppSessionResult> {
    try {
      await store.write(refreshToken);
      return { type: 'saved' };
    } catch {
      return { type: 'failed' };
    }
  }

  async function renewToken(): Promise<AppSessionResult> {
    try {
      const refreshToken = await store.read();
      if (!refreshToken) return { type: 'expired' };

      const response = await post('/api/v1/auth/reissue', { refreshToken });
      if (REJECTED_STATUSES.includes(response.status)) {
        await store.remove();
        return { type: 'expired' };
      }
      if (!response.ok) return { type: 'unavailable' };

      const tokens = await readTokens(response);
      // 새 토큰을 저장하기 전에 답하면, 그사이 앱이 꺼졌을 때 이미 쓴 토큰만 남아 로그인이 끊긴다
      await store.write(tokens.refreshToken);
      return { type: 'renewed', accessToken: tokens.accessToken };
    } catch {
      return { type: 'unavailable' };
    }
  }

  async function endSession() {
    const refreshToken = await store.read().catch(() => null);
    const fcmToken = await readPushToken().catch(() => null);
    // 다음 로그인의 저장이 막히지 않게 응답을 기다리지 않는다. 저장소에서 지우지 못해도 서버의 로그인은 끊기도록 먼저 보낸다
    if (refreshToken) {
      post('/api/v1/auth/logout', fcmToken ? { refreshToken, fcmToken } : { refreshToken }).catch(
        () => undefined,
      );
    }
    await store.remove().catch(() => undefined);
  }

  return {
    save: (refreshToken: string) => runInOrder(() => saveToken(refreshToken)),
    renew: () => runInOrder(renewToken),
    end: () => runInOrder(endSession),
  };
}
