/** 푸시(FCM) 토큰을 웹에 넘겨 주는 앱이 user agent에 붙이는 이름. 이 이름이 없는 이전 앱과 브라우저에서는 푸시를 받지 않습니다. */
export const APP_PUSH_USER_AGENT = 'OmicaNativePush';

/** 앱이 보낸 `AppPushEvent`를 웹이 `window`에서 받는 이벤트 이름 */
export const APP_PUSH_EVENT = 'omica-app-push';

/** 백엔드에 푸시 토큰을 등록할 때 보내는 기기 종류 */
export type PushDeviceType = 'ANDROID' | 'IOS';

/**
 * @description 웹이 WebView의 `postMessage`로 앱에 보내는 푸시 토큰 요청
 *
 * @remarks
 * `canAsk`가 `true`면 알림 권한을 아직 묻지 않은 기기에서 권한을 묻습니다. `false`면 이미 허용된 기기에서만 토큰을 줍니다.
 * 권한이 없거나 토큰을 받지 못하면 답하지 않습니다.
 * @public
 */
export interface PushTokenRequest {
  type: 'push-token';
  canAsk: boolean;
}

/**
 * @description 웹이 알림을 눌러 연 화면으로 갈 수 있게 됐다고 앱에 알리는 메시지
 *
 * @remarks 로그인한 뒤 홈에 오면 보냅니다. 앱은 그 전에 누른 알림을 쥐고 있다가 이때 넘깁니다.
 * @public
 */
export interface PushOpenReadyRequest {
  type: 'push-open-ready';
}

/** 웹이 앱에 보내는 푸시 메시지 */
export type PushRequest = PushTokenRequest | PushOpenReadyRequest;

/** 서버가 푸시에 실어 보낸 `data`. `type`과 화면을 정할 값(`roomId`, `photoId` 등)이 모두 문자열로 옵니다. */
export type PushData = Record<string, string>;

/**
 * @description 앱이 웹에 보내는 푸시 이벤트
 *
 * @remarks
 * `token`은 웹이 요청했을 때와, 앱이 켜져 있는 동안 FCM이 토큰을 바꿨을 때 보냅니다.
 * `open`은 사용자가 알림을 눌렀을 때 그 푸시의 `data`를 보냅니다.
 * @public
 */
export type AppPushEvent =
  | { type: 'token'; fcmToken: string; deviceType: PushDeviceType }
  | { type: 'open'; data: PushData };
