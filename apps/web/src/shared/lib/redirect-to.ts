/** 브라우저를 다른 사이트로 보냅니다. 테스트에서 바꿔 끼울 수 있게 `location.assign`을 감쌌습니다. */
export function redirectTo(url: string) {
  window.location.assign(url);
}
