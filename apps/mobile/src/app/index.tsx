import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

function readWebUrl() {
  const url = process.env.EXPO_PUBLIC_WEB_URL;
  if (!url) {
    throw new Error('EXPO_PUBLIC_WEB_URL이 없다. apps/mobile/.env.example을 .env.local로 복사한다');
  }
  return url;
}

const WEB_URL = readWebUrl();

/** 앱 화면 전체를 웹(apps/web)으로 채운다. 안전 영역은 웹이 env(safe-area-inset-*)로 처리한다 */
export default function WebScreen() {
  // Uniwind의 className은 RN 기본 컴포넌트에만 붙어서 WebView는 style을 쓴다
  return <WebView source={{ uri: WEB_URL }} style={StyleSheet.absoluteFill} />;
}
