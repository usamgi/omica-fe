import { describe, expect, it } from 'vitest';

import { toSocialAccounts } from './social-account-mapper';

describe('toSocialAccounts', () => {
  it('서버의 대문자 공급자를 바꾸고 나머지 값은 그대로 둔다', () => {
    const accounts = toSocialAccounts([
      { provider: 'KAKAO', email: 'a@kakao.com', linkedAt: '2026-12-01T10:00:00+09:00' },
    ]);

    expect(accounts).toEqual([
      { provider: 'kakao', email: 'a@kakao.com', linkedAt: '2026-12-01T10:00:00+09:00' },
    ]);
  });

  it('화면이 모르는 공급자는 뺀다', () => {
    const accounts = toSocialAccounts([
      { provider: 'NAVER', email: null, linkedAt: '2026-12-01T10:00:00+09:00' },
      { provider: 'GOOGLE', email: null, linkedAt: '2026-12-02T10:00:00+09:00' },
    ]);

    expect(accounts.map(({ provider }) => provider)).toEqual(['google']);
  });
});
