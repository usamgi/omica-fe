export type AccountProvider = 'kakao' | 'apple' | 'google';

export interface LinkedAccount {
  provider: AccountProvider;
  /** 연결된 계정의 이메일. 연결하지 않았으면 `null`입니다. */
  email: string | null;
}
