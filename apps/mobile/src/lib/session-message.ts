import type { AppSessionRequest } from '@mission/shared';

/**
 * @description 웹이 보낸 메시지에서 로그인 토큰 요청을 꺼냅니다.
 *
 * @remarks
 * WebView에 뜬 어느 페이지든 보낼 수 있어서, 모양이 맞지 않으면 `null`을 돌려 무시하게 합니다.
 * @internal
 */
export function readSessionRequest(data: string): AppSessionRequest | null {
  try {
    const message: unknown = JSON.parse(data);
    if (typeof message !== 'object' || message === null) return null;

    const { type, session, refreshToken } = message as Record<string, unknown>;
    if (type === 'session-end') return { type };
    if (typeof session !== 'string') return null;
    if (type === 'session-renew') return { type, session };
    if (type === 'session-save' && typeof refreshToken === 'string' && refreshToken) {
      return { type, session, refreshToken };
    }
    return null;
  } catch {
    return null;
  }
}
