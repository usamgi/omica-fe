import type { SocialProvider } from '@/shared/auth/social-provider';

/** 계정 줄에 보이는 공급자 이름 */
export const ACCOUNT_NAMES: Record<SocialProvider, string> = {
  kakao: '카카오 계정',
  apple: '애플 계정',
  google: '구글 계정',
};

export interface LinkedAccount {
  provider: SocialProvider;
  isLinked: boolean;
  /** 연결된 계정의 이메일. 연결하지 않았거나 공급자가 이메일을 주지 않았으면 `null`입니다. */
  email: string | null;
}

export interface BlockedUser {
  id: string;
  nickname: string;
  /** 프로필 사진. 없으면 `null`이고 닉네임 첫 글자를 보여 줍니다. */
  avatarUrl: string | null;
}
