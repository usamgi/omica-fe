import { toSocialProvider } from '@/shared/auth/social-provider';

import type { SocialAccount, SocialAccountResponse } from './member-types';

/**
 * @description 서버의 연결된 계정을 화면의 공급자로 바꿉니다. 화면이 모르는 공급자는 뺍니다.
 * @internal
 */
export function toSocialAccounts(accounts: SocialAccountResponse[]): SocialAccount[] {
  return accounts.flatMap(({ provider, ...account }) => {
    const known = toSocialProvider(provider);
    return known ? [{ ...account, provider: known }] : [];
  });
}
