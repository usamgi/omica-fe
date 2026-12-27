import {
  APP_CAMERA_EVENT,
  APP_CAMERA_USER_AGENT,
  type AppCameraEvent,
  type CameraRequest,
} from '@mission/shared';

/**
 * @description 네이티브 카메라를 띄울 수 있는 앱 안인지
 *
 * @remarks 브라우저와, 네이티브 카메라가 들어가기 전에 설치한 앱에서는 `false`입니다.
 * @internal
 */
export function hasAppCamera(userAgent: string) {
  return userAgent.includes(APP_CAMERA_USER_AGENT);
}

/** 앱에 카메라 요청을 보냅니다. 앱 밖에서는 아무것도 하지 않습니다. */
export function postCameraRequest(request: CameraRequest) {
  window.ReactNativeWebView?.postMessage(JSON.stringify(request));
}

/**
 * @description 앱이 보내는 카메라 소식을 받습니다.
 *
 * @returns 그만 받을 때 부르는 함수
 * @internal
 */
export function subscribeAppCamera(onEvent: (event: AppCameraEvent) => void) {
  const handleEvent = (event: Event) => onEvent((event as CustomEvent<AppCameraEvent>).detail);
  window.addEventListener(APP_CAMERA_EVENT, handleEvent);

  return () => window.removeEventListener(APP_CAMERA_EVENT, handleEvent);
}

/** 앱이 보낸 base64 JPEG를 웹 카메라의 사진과 같은 `Blob`으로 바꿉니다. */
export function toPhotoBlob(base64: string) {
  const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));

  return new Blob([bytes], { type: 'image/jpeg' });
}
