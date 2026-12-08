import { APP_USER_AGENT } from '@mission/shared';

/** 앱 WebView 안에서 열렸는지. 앱은 네이티브 스플래시를 이미 보여 주므로 웹 스플래시를 건너뛴다 */
export function isInApp(userAgent: string) {
  return userAgent.includes(APP_USER_AGENT);
}
