import { isIosApp } from '@/shared/lib/app-env';

const SOCIAL_PROVIDERS = ['kakao', 'google', 'apple'] as const;

export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number];

export const SOCIAL_PROVIDER_NAMES: Record<SocialProvider, string> = {
  kakao: '카카오',
  google: '구글',
  apple: '애플',
};

/** 백엔드에 로그인·연동 API가 있는 공급자. 백엔드에 Apple이 생기면 여기서 `Exclude`를 푼다 */
export type ServerSocialProvider = Exclude<SocialProvider, 'apple'>;

export function isServerSocialProvider(provider: SocialProvider): provider is ServerSocialProvider {
  return provider !== 'apple';
}

/** Apple은 iOS 앱 안에서만 보여 준다. 웹 브라우저와 Android 앱은 숨긴다 */
export function isProviderVisible(provider: SocialProvider, userAgent: string) {
  return provider !== 'apple' || isIosApp(userAgent);
}

/** 서버는 공급자를 대문자(`KAKAO`)로 줍니다. 모르는 공급자면 `null` */
export function toSocialProvider(value: string | null): SocialProvider | null {
  const lower = value?.toLowerCase();
  return SOCIAL_PROVIDERS.find((provider) => provider === lower) ?? null;
}
