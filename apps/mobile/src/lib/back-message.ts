import type { AppBackMessage } from '@mission/shared';

/**
 * @description 웹이 보낸 메시지에서 뒤로 가기 메시지를 꺼냅니다.
 *
 * @remarks
 * WebView에 뜬 어느 페이지든 보낼 수 있어서, 모양이 맞지 않으면 `null`을 돌려 무시하게 합니다.
 * @internal
 */
export function readBackMessage(data: string): AppBackMessage | null {
  try {
    const message: unknown = JSON.parse(data);
    if (typeof message !== 'object' || message === null) return null;

    const { type } = message as Record<string, unknown>;
    return type === 'back-ready' || type === 'exit-app' ? { type } : null;
  } catch {
    return null;
  }
}
