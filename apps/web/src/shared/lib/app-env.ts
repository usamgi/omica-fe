import { APP_USER_AGENT } from '@mission/shared';

/** 앱 WebView 안에서 열렸는지. 앱이 user agent에 `OmicaApp/<플랫폼>`을 붙인다 */
export function isInApp(userAgent: string) {
  return userAgent.includes(APP_USER_AGENT);
}

/** iOS 앱 WebView 안에서 열렸는지 */
export function isIosApp(userAgent: string) {
  return userAgent.includes(`${APP_USER_AGENT}/ios`);
}
