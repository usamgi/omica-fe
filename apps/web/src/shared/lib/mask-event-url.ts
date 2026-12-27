/**
 * @description 방문과 성능 통계로 보내는 주소에서 사용자마다 다른 값을 가립니다.
 *
 * @remarks
 * 주소에는 초대 코드와 소셜 로그인 코드가 들어 있어 그대로 보내면 안 됩니다. 영문 소문자와 `-`로 된 조각만 남기고 나머지는 `:id`로 바꾸며, `?`와 `#` 뒤는 버립니다.
 * 경로에 새 값을 넣을 때 그 값이 영문 소문자로만 될 수 있으면 여기서 가려지지 않습니다.
 */
export function maskEventUrl<T extends { url: string }>(event: T): T {
  const { origin, pathname } = new URL(event.url);
  const path = pathname
    .split('/')
    .map((segment) => (/^[a-z-]*$/.test(segment) ? segment : ':id'))
    .join('/');

  return { ...event, url: `${origin}${path}` };
}
