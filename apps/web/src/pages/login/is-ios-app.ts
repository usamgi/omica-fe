import { APP_USER_AGENT } from '@mission/shared';

/** iOS 앱 WebView 안에서 열렸는지. 앱이 user agent에 `OmicaApp/ios`를 붙인다. 웹 브라우저와 Android 앱은 Apple 로그인을 보여 주지 않는다 */
export function isIosApp(userAgent: string) {
  return userAgent.includes(`${APP_USER_AGENT}/ios`);
}
