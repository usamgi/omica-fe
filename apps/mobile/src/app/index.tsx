import { APP_USER_AGENT } from '@mission/shared';
import * as SplashScreen from 'expo-splash-screen';
import { Platform, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

function readWebUrl() {
  const url = process.env.EXPO_PUBLIC_WEB_URL;
  if (!url) {
    throw new Error('EXPO_PUBLIC_WEB_URL이 없다. apps/mobile/.env.example을 .env.local로 복사한다');
  }
  return url;
}

const WEB_URL = readWebUrl();

// 웹이 뜨기 전 빈 WebView가 보이지 않도록 첫 로드가 끝날 때까지 스플래시를 띄워 둔다
void SplashScreen.preventAutoHideAsync();

/** 앱 화면 전체를 웹(apps/web)으로 채운다. 안전 영역은 웹이 env(safe-area-inset-*)로 처리한다 */
export default function WebScreen() {
  // Uniwind의 className은 RN 기본 컴포넌트에만 붙어서 WebView는 style을 쓴다
  // onLoadEnd는 로드에 실패해도 불리므로 스플래시에 갇히지 않는다
  return (
    <WebView
      source={{ uri: WEB_URL }}
      style={StyleSheet.absoluteFill}
      // 웹이 앱 안인 줄 알고 웹 스플래시를 건너뛰고, 플랫폼별 로그인 버튼(iOS의 Apple)을 고르게 한다
      applicationNameForUserAgent={`${APP_USER_AGENT}/${Platform.OS}`}
      onLoadEnd={() => SplashScreen.hide()}
    />
  );
}
