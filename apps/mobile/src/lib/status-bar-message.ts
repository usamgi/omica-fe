import type { StatusBarStyle } from '@mission/shared';

/**
 * 웹이 보낸 메시지에서 상태 표시줄 글자색을 꺼냅니다.
 * WebView에 뜬 어느 페이지든 보낼 수 있어서, 모양이 맞지 않으면 `null`을 돌려 무시하게 합니다.
 */
export function readStatusBarStyle(data: string): StatusBarStyle | null {
  try {
    const message: unknown = JSON.parse(data);
    if (typeof message !== 'object' || message === null) return null;
    const { type, style } = message as Record<string, unknown>;
    if (type !== 'status-bar') return null;
    return style === 'light' || style === 'dark' ? style : null;
  } catch {
    return null;
  }
}
