import { APP_CAMERA_EVENT, type AppCameraEvent, type CameraRequest } from '@mission/shared';
import { type RefObject, useCallback, useRef, useState } from 'react';
import type { WebView } from 'react-native-webview';

import { readCameraRequest } from '@/lib/camera-message';
import { isSameOrigin, webEventScript } from '@/lib/web-message';

import type { NativeCameraHandle } from './NativeCamera';

type CameraOpenRequest = Extract<CameraRequest, { type: 'camera-open' }>;

/** WebView가 `onMessage`로 준 메시지와, 메시지를 보낸 페이지의 주소 */
interface WebMessage {
  data: string;
  url: string;
}

/**
 * @description 웹이 보낸 요청대로 네이티브 카메라를 켜고 끄고, 카메라 소식을 웹에 돌려줍니다.
 *
 * @remarks
 * `webUrl`과 출처가 같은 페이지의 요청만 따릅니다. 카메라 요청이 아닌 메시지는 무시하므로 `applyCameraMessage`에 모든 메시지를 넘겨도 됩니다. 페이지가 새로 뜨거나 WebView가 종료되면 웹이 카메라를 닫아 달라고 하지 못하므로, 호출부가 `closeCamera`를 불러야 합니다.
 * @returns 켜진 카메라의 요청 `cameraRequest`(꺼졌으면 `null`), `NativeCamera`에 넘길 `cameraRef`와 `sendCameraEvent`, 웹 메시지를 받는 `applyCameraMessage`, 카메라를 끄는 `closeCamera`
 * @internal
 */
export function useCameraBridge(webViewRef: RefObject<WebView<object> | null>, webUrl: string) {
  const cameraRef = useRef<NativeCameraHandle>(null);
  const [cameraRequest, setCameraRequest] = useState<CameraOpenRequest | null>(null);

  /** `NativeCamera`가 effect에서 쓰므로 참조가 바뀌지 않아야 합니다. */
  const sendCameraEvent = useCallback(
    (event: AppCameraEvent) => {
      webViewRef.current?.injectJavaScript(webEventScript(APP_CAMERA_EVENT, event, webUrl));
    },
    [webViewRef, webUrl],
  );

  function applyCameraMessage({ data, url }: WebMessage) {
    const message = readCameraRequest(data);
    if (!message || !isSameOrigin(url, webUrl)) return;

    if (message.type === 'camera-open') setCameraRequest(message);
    else if (message.type === 'camera-close') setCameraRequest(null);
    else if (message.session === cameraRequest?.session) void cameraRef.current?.capture();
  }

  return {
    cameraRequest,
    cameraRef,
    sendCameraEvent,
    applyCameraMessage,
    closeCamera: () => setCameraRequest(null),
  };
}
