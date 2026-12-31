import {
  APP_APPLE_LOGIN_USER_AGENT,
  APP_CAMERA_USER_AGENT,
  APP_LOGIN_USER_AGENT,
  APP_PUSH_USER_AGENT,
  APP_SESSION_USER_AGENT,
  APP_SHARE_USER_AGENT,
  APP_SPLASH_USER_AGENT,
  APP_USER_AGENT,
} from '@mission/shared';
import * as SplashScreen from 'expo-splash-screen';
import { setStatusBarStyle } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import { WebView, type WebViewProps } from 'react-native-webview';

import { useBackBridge } from '@/back/use-back-bridge';
import { useSwipeBack } from '@/back/use-swipe-back';
import { NativeCamera } from '@/camera/NativeCamera';
import { useCameraBridge } from '@/camera/use-camera-bridge';
import { isBrowserUrl } from '@/lib/browser-url';
import { readStatusBarStyle } from '@/lib/status-bar-message';
import { isSameOrigin } from '@/lib/web-message';
import { hasAppleLogin, hasSocialLogin } from '@/login/social-login';
import { useLoginBridge } from '@/login/use-login-bridge';
import { hasPush } from '@/push/push-token';
import { usePushBridge } from '@/push/use-push-bridge';
import { useSessionBridge } from '@/session/use-session-bridge';
import { useShareBridge } from '@/share/use-share-bridge';

function readWebUrl() {
  const url = process.env.EXPO_PUBLIC_WEB_URL;
  if (!url) {
    throw new Error('EXPO_PUBLIC_WEB_URL이 없다. apps/mobile/.env.example을 .env.local로 복사한다');
  }
  return url;
}

const WEB_URL = readWebUrl();

/** 웹이 앱 안인 줄 알고, 앱이 가진 네이티브 기능을 고르게 합니다. */
const USER_AGENT = [
  `${APP_USER_AGENT}/${Platform.OS}`,
  APP_CAMERA_USER_AGENT,
  APP_SHARE_USER_AGENT,
  APP_SESSION_USER_AGENT,
  APP_SPLASH_USER_AGENT,
  ...(hasSocialLogin ? [APP_LOGIN_USER_AGENT] : []),
  ...(hasAppleLogin ? [APP_APPLE_LOGIN_USER_AGENT] : []),
  ...(hasPush ? [APP_PUSH_USER_AGENT] : []),
].join(' ');

/**
 * 웹이 새 창으로 연 주소(피드백 구글폼 등)를 앱 안이 아니라 기기 기본 브라우저로 엽니다.
 * 같은 창 이동(소셜 로그인 등)은 WebView 안에서 그대로 진행되도록 새 창만 넘깁니다.
 */
const openInBrowser: WebViewProps['onOpenWindow'] = ({ nativeEvent }) => {
  if (isBrowserUrl(nativeEvent.targetUrl)) void Linking.openURL(nativeEvent.targetUrl);
};

// 웹이 뜨기 전 빈 WebView가 보이지 않도록 첫 로드가 끝날 때까지 스플래시를 띄워 둔다
void SplashScreen.preventAutoHideAsync();

/** 앱 화면 전체를 웹(apps/web)으로 채운다. 안전 영역은 웹이 env(safe-area-inset-*)로 처리한다 */
export default function WebScreen() {
  const webViewRef = useRef<WebView<object>>(null);
  const [webViewKey, setWebViewKey] = useState(0);
  const { cameraRequest, cameraRef, sendCameraEvent, applyCameraMessage, closeCamera } =
    useCameraBridge(webViewRef, WEB_URL);
  const applyShareMessage = useShareBridge(webViewRef, WEB_URL);
  const applyLoginMessage = useLoginBridge(webViewRef, WEB_URL);
  const applySessionMessage = useSessionBridge(webViewRef, WEB_URL);
  const { applyPushMessage, resetPushOpen } = usePushBridge(webViewRef, WEB_URL);
  const { goBack, applyBackMessage, trackNavigation, resetBack } = useBackBridge(
    webViewRef,
    WEB_URL,
  );
  const swipeBack = useSwipeBack(goBack);

  /** 웹이 화면마다 알려 주는 상태 표시줄 글자색과 카메라, 공유, 로그인, 토큰, 푸시, 뒤로 가기 요청을 따릅니다. 모양이 맞지 않는 메시지는 무시합니다. */
  const applyWebMessage: WebViewProps['onMessage'] = ({ nativeEvent }) => {
    const style = readStatusBarStyle(nativeEvent.data);
    if (style) setStatusBarStyle(style);
    applyCameraMessage(nativeEvent);
    applyBackMessage(nativeEvent);
    void applyShareMessage(nativeEvent);
    void applyLoginMessage(nativeEvent);
    void applySessionMessage(nativeEvent);
    void applyPushMessage(nativeEvent);
  };

  /** 메모리가 부족해 OS가 웹만 종료하면 빈 화면이 남으므로 WebView를 새로 띄웁니다. */
  function restartWebView() {
    closeCamera();
    resetBack();
    resetPushOpen();
    setWebViewKey((key) => key + 1);
  }

  // Uniwind의 className은 RN 기본 컴포넌트에만 붙어서 WebView는 style을 쓴다
  // onLoadEnd는 로드에 실패해도 불리므로 스플래시에 갇히지 않는다
  return (
    <GestureHandlerRootView style={StyleSheet.absoluteFill}>
      <GestureDetector gesture={swipeBack}>
        <View style={StyleSheet.absoluteFill}>
          <WebView
            key={webViewKey}
            ref={webViewRef}
            source={{ uri: WEB_URL }}
            style={StyleSheet.absoluteFill}
            applicationNameForUserAgent={USER_AGENT}
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            mediaCapturePermissionGrantType="grantIfSameHostElsePrompt"
            // 웹을 끌면 화면만 밀리고 그 위에 겹친 카메라 영상은 제자리에 남아서, 카메라가 켜진 동안은 밀리지 않게 한다
            scrollEnabled={cameraRequest === null}
            onLoadStart={({ nativeEvent }) => {
              // 촬영 중에 페이지가 새로 뜨면 웹이 카메라를 닫아 달라고 하지 못한다
              closeCamera();
              // Android는 웹 안에서 화면만 옮겨도 onLoadStart를 부르므로, 다른 사이트로 나갈 때만 푼다
              if (!isSameOrigin(nativeEvent.url, WEB_URL)) resetPushOpen();
            }}
            onNavigationStateChange={trackNavigation}
            onLoadEnd={() => SplashScreen.hide()}
            onOpenWindow={openInBrowser}
            onMessage={applyWebMessage}
            onContentProcessDidTerminate={restartWebView}
            onRenderProcessGone={restartWebView}
          />
          {cameraRequest ? (
            <NativeCamera
              // session도 WebView의 key도 0부터 세므로, 접두사가 없으면 두 key가 겹친다
              key={`camera-${cameraRequest.session}`}
              ref={cameraRef}
              session={cameraRequest.session}
              facing={cameraRequest.facing}
              frame={cameraRequest.frame}
              onEvent={sendCameraEvent}
            />
          ) : null}
        </View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}
