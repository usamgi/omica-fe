/** 두 주소의 출처(스킴, 호스트, 포트)가 같은지 봅니다. 주소가 아니면 `false`입니다. */
export function isSameOrigin(url: string, other: string) {
  try {
    return new URL(url).origin === new URL(other).origin;
  } catch {
    return false;
  }
}

/**
 * @description 앱의 소식을 웹에 이벤트로 알리는, WebView에 넣을 스크립트를 만듭니다.
 *
 * @remarks
 * 사진이나 로그인 토큰이 다른 사이트로 넘어가지 않도록 `webUrl`과 출처가 같은 페이지에서만 이벤트를 띄웁니다.
 * @internal
 */
export function webEventScript(eventName: string, detail: object, webUrl: string) {
  const origin = JSON.stringify(new URL(webUrl).origin);
  const name = JSON.stringify(eventName);

  return `if (location.origin === ${origin}) window.dispatchEvent(new CustomEvent(${name}, { detail: ${JSON.stringify(detail)} })); true;`;
}
