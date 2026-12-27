import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import type { ConfigContext, ExpoConfig } from 'expo/config';
import {
  AndroidConfig,
  withAndroidManifest,
  withPodfileProperties,
  withProjectBuildGradle,
} from 'expo/config-plugins';

const GOOGLE_CLIENT_ID_SUFFIX = '.apps.googleusercontent.com';

/** `src/push/push-notifications.ts`의 `PUSH_CHANNEL_ID`와 같아야 합니다. 앱이 이 이름으로 채널을 만듭니다. */
const PUSH_CHANNEL_ID = 'default';

/** 켜 두면 iOS 개발 빌드가 카카오 로그인 중에 종료됩니다. 검사기가 카카오 SDK(Alamofire)의 콜백을 다른 큐에서 부르기 때문입니다. */
function withoutIosNetworkInspector(config: ExpoConfig): ExpoConfig {
  return withPodfileProperties(config, (podfileConfig) => {
    podfileConfig.modResults.EX_DEV_CLIENT_NETWORK_INSPECTOR = 'false';
    return podfileConfig;
  });
}

const KAKAO_REPOSITORY = `
allprojects {
  repositories {
    exclusiveContent {
      forRepository {
        maven { url 'https://devrepo.kakao.com/nexus/content/groups/public/' }
      }
      filter { includeGroup 'com.kakao.sdk' }
    }
  }
}
`;

/** 카카오 SDK는 Maven Central에 없습니다. 카카오 저장소에서만 찾게 하지 않으면 Gradle이 Maven Central에 먼저 묻고, 거기서 요청을 제한(429)하면 빌드가 멈춥니다. */
function withKakaoRepository(config: ExpoConfig): ExpoConfig {
  return withProjectBuildGradle(config, (gradleConfig) => {
    if (!gradleConfig.modResults.contents.includes(KAKAO_REPOSITORY)) {
      gradleConfig.modResults.contents += KAKAO_REPOSITORY;
    }
    return gradleConfig;
  });
}

/** `expo-notifications`와 Firebase 메시징이 서로 다른 값을 넣는 항목과, 그 값이 든 속성 */
const PUSH_META_DATA: Record<string, string> = {
  'com.google.firebase.messaging.default_notification_channel_id': 'android:value',
  'com.google.firebase.messaging.default_notification_color': 'android:resource',
};

/** 어느 값을 쓸지 정하지 않으면 매니페스트를 합치다 Android 빌드가 실패합니다. `expo-notifications`에 준 값을 씁니다. */
function withPushManifest(config: ExpoConfig): ExpoConfig {
  return withAndroidManifest(config, (manifestConfig) => {
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(manifestConfig.modResults);
    for (const { $: attributes } of application['meta-data'] ?? []) {
      const replaced = PUSH_META_DATA[attributes['android:name']];
      if (replaced) Object.assign(attributes, { 'tools:replace': replaced });
    }
    return manifestConfig;
  });
}

/**
 * 푸시(FCM)에 필요한 Firebase 설정을 더합니다.
 * EAS 빌드는 파일 환경변수(`GOOGLE_SERVICES_JSON`, `GOOGLE_SERVICE_INFO_PLIST`)로, 로컬 빌드는 이 폴더의 파일로 받습니다. 두 파일은 커밋하지 않습니다.
 * 파일이 없으면 Firebase 플러그인이 prebuild를 멈추므로 둘 다 있을 때만 넣습니다. 앱은 `src/push/push-token.ts`의 `hasPush`로 같은 조건을 봅니다.
 */
function withPush(config: ExpoConfig, projectRoot: string): ExpoConfig {
  const androidFile = process.env.GOOGLE_SERVICES_JSON ?? './google-services.json';
  const iosFile = process.env.GOOGLE_SERVICE_INFO_PLIST ?? './GoogleService-Info.plist';
  if (
    !existsSync(resolve(projectRoot, androidFile)) ||
    !existsSync(resolve(projectRoot, iosFile))
  ) {
    return config;
  }

  const backgroundModes = (config.ios?.infoPlist?.UIBackgroundModes as string[] | undefined) ?? [];
  return withPushManifest({
    ...config,
    ios: {
      ...config.ios,
      googleServicesFile: iosFile,
      // SDK 51부터 Expo가 알림 권한 항목을 늘 넣지 않아 직접 넣는다
      entitlements: { ...config.ios?.entitlements, 'aps-environment': 'production' },
      infoPlist: {
        ...config.ios?.infoPlist,
        UIBackgroundModes: [...backgroundModes, 'remote-notification'],
      },
    },
    android: { ...config.android, googleServicesFile: androidFile },
    plugins: [
      ...(config.plugins ?? []),
      '@react-native-firebase/app',
      '@react-native-firebase/messaging',
      // 아이콘은 Android 상태 표시줄과 알림의 작은 아이콘이다. Firebase 플러그인도 이 아이콘과 색을 가져다 쓴다
      [
        'expo-notifications',
        {
          icon: './assets/images/android-icon-monochrome.png',
          color: '#FB786D',
          defaultChannel: PUSH_CHANNEL_ID,
        },
      ],
      // React Native Firebase(v27)는 iOS에서 dynamic 프레임워크가 필요하다. static이면 pod install이 실패한다
      ['expo-build-properties', { ios: { useFrameworks: 'dynamic' } }],
    ],
  });
}

/**
 * `app.json`에 소셜 로그인 SDK 설정을 더합니다.
 * 키가 없으면 SDK 플러그인이 prebuild를 멈추므로, 키가 모두 있을 때만 넣습니다. 조건은 `src/login/social-login.ts`의 `hasSocialLogin`과 같아야 합니다.
 */
export default function appConfig({ config, projectRoot }: ConfigContext): ExpoConfig {
  const kakaoAppKey = process.env.EXPO_PUBLIC_KAKAO_NATIVE_APP_KEY;
  const googleIosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  const googleWebClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  const baseConfig = withPush(config as ExpoConfig, projectRoot);

  if (!kakaoAppKey || !googleIosClientId || !googleWebClientId) return baseConfig;

  const iosUrlScheme = `com.googleusercontent.apps.${googleIosClientId.replace(GOOGLE_CLIENT_ID_SUFFIX, '')}`;

  return withKakaoRepository(
    withoutIosNetworkInspector({
      ...baseConfig,
      plugins: [
        ...(baseConfig.plugins ?? []),
        ['@react-native-seoul/kakao-login', { kakaoAppKey }],
        ['@react-native-google-signin/google-signin', { iosUrlScheme }],
      ],
    }),
  );
}
