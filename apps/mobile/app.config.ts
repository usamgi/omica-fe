import type { ConfigContext, ExpoConfig } from 'expo/config';
import { withPodfileProperties } from 'expo/config-plugins';

const GOOGLE_CLIENT_ID_SUFFIX = '.apps.googleusercontent.com';

/** 켜 두면 iOS 개발 빌드가 카카오 로그인 중에 종료됩니다. 검사기가 카카오 SDK(Alamofire)의 콜백을 다른 큐에서 부르기 때문입니다. */
function withoutIosNetworkInspector(config: ExpoConfig): ExpoConfig {
  return withPodfileProperties(config, (podfileConfig) => {
    podfileConfig.modResults.EX_DEV_CLIENT_NETWORK_INSPECTOR = 'false';
    return podfileConfig;
  });
}

/**
 * `app.json`에 소셜 로그인 SDK 설정을 더합니다.
 * 키가 없으면 SDK 플러그인이 prebuild를 멈추므로, 키가 모두 있을 때만 넣습니다. 조건은 `src/login/social-login.ts`의 `hasSocialLogin`과 같아야 합니다.
 */
export default function appConfig({ config }: ConfigContext): ExpoConfig {
  const kakaoAppKey = process.env.EXPO_PUBLIC_KAKAO_NATIVE_APP_KEY;
  const googleIosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  const googleWebClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  const baseConfig = config as ExpoConfig;

  if (!kakaoAppKey || !googleIosClientId || !googleWebClientId) return baseConfig;

  const iosUrlScheme = `com.googleusercontent.apps.${googleIosClientId.replace(GOOGLE_CLIENT_ID_SUFFIX, '')}`;

  return withoutIosNetworkInspector({
    ...baseConfig,
    plugins: [
      ...(baseConfig.plugins ?? []),
      ['@react-native-seoul/kakao-login', { kakaoAppKey }],
      ['@react-native-google-signin/google-signin', { iosUrlScheme }],
    ],
  });
}
