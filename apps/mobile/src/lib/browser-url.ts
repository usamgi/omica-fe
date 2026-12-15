/**
 * 웹이 새 창으로 연 주소를 기기 브라우저로 넘겨도 되는지 봅니다.
 * http, https만 넘기고 `javascript:`, `intent:` 같은 다른 스킴은 막습니다.
 */
export function isBrowserUrl(url: string) {
  try {
    const { protocol } = new URL(url);
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
}
