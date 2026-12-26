import type { PushTokenRequest } from '@mission/shared';

/**
 * @description 웹이 보낸 메시지에서 푸시 토큰 요청을 꺼냅니다.
 *
 * @remarks
 * WebView에 뜬 어느 페이지든 보낼 수 있어서, 모양이 맞지 않으면 `null`을 돌려 무시하게 합니다.
 * @internal
 */
export function readPushRequest(data: string): PushTokenRequest | null {
  try {
    const message: unknown = JSON.parse(data);
    if (typeof message !== 'object' || message === null) return null;

    const { type, canAsk } = message as Record<string, unknown>;
    if (type !== 'push-token' || typeof canAsk !== 'boolean') return null;
    return { type, canAsk };
  } catch {
    return null;
  }
}
