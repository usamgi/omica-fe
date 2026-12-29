/**
 * 앱(apps/mobile)과 웹(apps/web)이 함께 쓰는 코드를 두는 곳.
 * 예) 도메인 타입, API 클라이언트, 날짜·미션 유틸 등
 *
 * 사용: import { ... } from '@mission/shared';
 */
export { APP_SPLASH_USER_AGENT, APP_USER_AGENT } from './app-user-agent';
export { APP_BACK_EVENT } from './back-message';
export type { AppBackMessage } from './back-message';
export { APP_CAMERA_EVENT, APP_CAMERA_USER_AGENT } from './camera-message';
export type { AppCameraEvent, CameraFacing, CameraFrame, CameraRequest } from './camera-message';
export { APP_APPLE_LOGIN_USER_AGENT, APP_LOGIN_EVENT, APP_LOGIN_USER_AGENT } from './login-message';
export type {
  AppLoginEvent,
  AppLoginProvider,
  AppLoginRequest,
  AppLoginResult,
} from './login-message';
export { APP_PUSH_EVENT, APP_PUSH_USER_AGENT } from './push-message';
export type {
  AppPushEvent,
  PushData,
  PushDeviceType,
  PushOpenReadyRequest,
  PushRequest,
  PushTokenRequest,
} from './push-message';
export { PHOTO_ASPECT, PHOTO_JPEG_QUALITY, PHOTO_MAX_LONG_EDGE } from './photo-spec';
export { APP_SESSION_EVENT, APP_SESSION_USER_AGENT } from './session-message';
export type { AppSessionEvent, AppSessionRequest, AppSessionResult } from './session-message';
export { APP_SHARE_EVENT, APP_SHARE_USER_AGENT } from './share-message';
export type { AppShareEvent, ShareImageRequest } from './share-message';
export type { StatusBarMessage, StatusBarStyle } from './status-bar-message';
