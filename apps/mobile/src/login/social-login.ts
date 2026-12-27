import type { AppLoginProvider, AppLoginResult } from '@mission/shared';

import { Platform } from 'react-native';

import { isKakaoCancel } from '@/lib/login-message';

const KAKAO_APP_KEY = process.env.EXPO_PUBLIC_KAKAO_NATIVE_APP_KEY;
const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

/** 카카오, 구글 SDK 키가 모두 들어간 빌드인지. 조건은 `app.config.ts`가 SDK를 설정하는 조건과 같아야 합니다. */
export const hasSocialLogin = Boolean(
  KAKAO_APP_KEY && GOOGLE_IOS_CLIENT_ID && GOOGLE_WEB_CLIENT_ID,
);

/** Apple은 iOS에 들어 있는 로그인이라 키가 필요 없습니다. */
export const hasAppleLogin = Platform.OS === 'ios';

// SDK를 파일 위에서 import하면 SDK가 없는 이전 개발 빌드가 켜지자마자 죽는다
async function loginWithKakao(): Promise<AppLoginResult> {
  // 카카오 라이브러리는 Android에 자기 예제 앱의 키를 기본값으로 넣어 둬서, 막지 않으면 남의 카카오 앱으로 로그인한다
  if (!hasSocialLogin) return { type: 'failed', provider: 'kakao' };

  const { login } = await import('@react-native-seoul/kakao-login');
  try {
    const { accessToken } = await login();
    return { type: 'success', provider: 'kakao', accessToken };
  } catch (error) {
    if (error instanceof Error && isKakaoCancel(error.message)) {
      return { type: 'cancelled', provider: 'kakao' };
    }
    throw error;
  }
}

async function loginWithGoogle(): Promise<AppLoginResult | null> {
  if (!hasSocialLogin) return { type: 'failed', provider: 'google' };

  const { GoogleSignin, isErrorWithCode, statusCodes } =
    await import('@react-native-google-signin/google-signin');
  GoogleSignin.configure({ iosClientId: GOOGLE_IOS_CLIENT_ID, webClientId: GOOGLE_WEB_CLIENT_ID });
  try {
    await GoogleSignin.hasPlayServices();
    // 지난번 계정이 남아 있으면 Android가 계정 선택 창을 건너뛴다
    await GoogleSignin.signOut();
    const response = await GoogleSignin.signIn();
    if (response.type === 'cancelled') return { type: 'cancelled', provider: 'google' };
    if (!response.data.idToken) throw new Error('구글이 ID 토큰을 주지 않았다');
    return { type: 'success', provider: 'google', idToken: response.data.idToken };
  } catch (error) {
    // 버튼을 두 번 눌렀다. 먼저 연 창이 결과를 알린다
    if (isErrorWithCode(error) && error.code === statusCodes.IN_PROGRESS) return null;
    throw error;
  }
}

async function loginWithApple(): Promise<AppLoginResult> {
  const { AppleAuthenticationScope, signInAsync } = await import('expo-apple-authentication');
  try {
    const { identityToken, authorizationCode } = await signInAsync({
      requestedScopes: [AppleAuthenticationScope.EMAIL],
    });
    if (!identityToken || !authorizationCode) throw new Error('Apple이 토큰을 주지 않았다');
    return { type: 'success', provider: 'apple', identityToken, authorizationCode };
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ERR_REQUEST_CANCELED') {
      return { type: 'cancelled', provider: 'apple' };
    }
    throw error;
  }
}

const LOGINS: Record<AppLoginProvider, () => Promise<AppLoginResult | null>> = {
  kakao: loginWithKakao,
  google: loginWithGoogle,
  apple: loginWithApple,
};

/**
 * @description 공급자의 네이티브 SDK로 로그인하고 웹에 알릴 결과를 돌려줍니다.
 *
 * @returns 이미 로그인 창이 열려 있어 따로 알릴 것이 없으면 `null`
 * @internal
 */
export async function loginWithSdk(provider: AppLoginProvider): Promise<AppLoginResult | null> {
  try {
    return await LOGINS[provider]();
  } catch (error) {
    console.warn(`${provider} 로그인 실패`, error);
    return { type: 'failed', provider };
  }
}
