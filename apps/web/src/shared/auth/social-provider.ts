import { isIosApp } from '@/shared/lib/app-env';

export type SocialProvider = 'kakao' | 'google' | 'apple';

/** 백엔드에 로그인·연동 API가 있는 공급자. 백엔드에 Apple이 생기면 여기서 `Exclude`를 푼다 */
export type ServerSocialProvider = Exclude<SocialProvider, 'apple'>;

export function isServerSocialProvider(provider: SocialProvider): provider is ServerSocialProvider {
  return provider !== 'apple';
}

/** Apple은 iOS 앱 안에서만 보여 준다. 웹 브라우저와 Android 앱은 숨긴다 */
export function isProviderVisible(provider: SocialProvider, userAgent: string) {
  return provider !== 'apple' || isIosApp(userAgent);
}
