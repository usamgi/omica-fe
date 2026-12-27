import { describe, expect, it } from 'vitest';

import { maskEventUrl } from './mask-event-url';

const ORIGIN = 'https://omica.test';

describe('maskEventUrl', () => {
  it.each([
    ['초대 코드', '/invite/AB12CD34', '/invite/:id'],
    ['소셜 로그인 코드', '/oauth/callback?code=secret&state=abc', '/oauth/callback'],
    ['# 뒤의 값', '/login#access_token=secret', '/login'],
    ['그룹 번호와 사진 번호', '/groups/12/photos/2026-12-26/345', '/groups/:id/photos/:id/:id'],
    ['채팅의 사진 번호', '/groups/12/chat?photo=7', '/groups/:id/chat'],
  ])('%s를 가린다', (_, path, expected) => {
    expect(maskEventUrl({ url: `${ORIGIN}${path}` }).url).toBe(`${ORIGIN}${expected}`);
  });

  it.each(['/', '/home', '/camera/add-groups'])('값이 없는 %s는 그대로 둔다', (path) => {
    expect(maskEventUrl({ url: `${ORIGIN}${path}` }).url).toBe(`${ORIGIN}${path}`);
  });

  it('주소가 아닌 값은 바꾸지 않는다', () => {
    expect(maskEventUrl({ type: 'pageview', url: `${ORIGIN}/home` }).type).toBe('pageview');
  });
});
