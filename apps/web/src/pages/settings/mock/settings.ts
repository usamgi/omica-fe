import type { LinkedAccount } from '@/pages/settings/settings-types';

/** 서버가 붙기 전에 보여 줄 설정 값입니다. 카카오만 연결된 상태입니다. */
export const MOCK_SETTINGS = {
  isNotificationOn: true,
  accounts: [
    { provider: 'kakao', email: 'rudgus@gmail.com' },
    { provider: 'apple', email: null },
    { provider: 'google', email: null },
  ] satisfies LinkedAccount[],
  blockedCount: 3,
};

export const MOCK_APP_VERSION = '1.0.0';
