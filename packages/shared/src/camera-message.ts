/** 네이티브 카메라를 띄울 수 있는 앱이 user agent에 붙이는 이름. 이 이름이 없는 이전 앱에서는 웹 카메라를 씁니다. */
export const APP_CAMERA_USER_AGENT = 'OmicaNativeCamera';

/** 앱이 보낸 `AppCameraEvent`를 웹이 `window`에서 받는 이벤트 이름 */
export const APP_CAMERA_EVENT = 'omica-app-camera';

/** 카메라 방향. 후면(`environment`)과 전면(`user`)입니다. */
export type CameraFacing = 'environment' | 'user';

/** 카메라 영상을 띄울 자리. WebView 왼쪽 위를 기준으로 한 CSS px입니다. */
export interface CameraFrame {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

/**
 * @description 웹이 WebView의 `postMessage`로 앱에 보내는 카메라 요청
 *
 * @remarks
 * `session`은 카메라를 새로 켤 때마다 바뀌는 값입니다. 앱은 같은 `session`의 `camera-open`을 다시 받으면 자리만 옮깁니다.
 * @public
 */
export type CameraRequest =
  | { type: 'camera-open'; session: string; facing: CameraFacing; frame: CameraFrame }
  | { type: 'camera-capture'; session: string }
  | { type: 'camera-close' };

/**
 * @description 앱이 웹에 보내는 카메라 소식. 요청의 `session`을 그대로 돌려줍니다.
 *
 * @remarks
 * `photo`의 `base64`는 앞에 `data:`가 붙지 않은 JPEG입니다.
 * @public
 */
export type AppCameraEvent = { session: string } & (
  | { type: 'ready' }
  | { type: 'denied' }
  | { type: 'unavailable' }
  | { type: 'photo'; base64: string }
  | { type: 'capture-failed' }
);
