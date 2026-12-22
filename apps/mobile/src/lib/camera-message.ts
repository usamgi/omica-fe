import type { AppCameraEvent, CameraFrame, CameraRequest } from '@mission/shared';
import { APP_CAMERA_EVENT } from '@mission/shared';

function readFrame(value: unknown): CameraFrame | null {
  if (typeof value !== 'object' || value === null) return null;

  const { x, y, width, height, radius } = value as Record<string, unknown>;
  const isValid = [x, y, width, height, radius].every(Number.isFinite);
  if (!isValid || (width as number) <= 0 || (height as number) <= 0) return null;

  return { x, y, width, height, radius } as CameraFrame;
}

/**
 * @description 웹이 보낸 메시지에서 카메라 요청을 꺼냅니다.
 *
 * @remarks
 * WebView에 뜬 어느 페이지든 보낼 수 있어서, 모양이 맞지 않으면 `null`을 돌려 무시하게 합니다.
 * @internal
 */
export function readCameraRequest(data: string): CameraRequest | null {
  try {
    const message: unknown = JSON.parse(data);
    if (typeof message !== 'object' || message === null) return null;

    const { type, session, facing, frame } = message as Record<string, unknown>;
    if (type === 'camera-close') return { type };
    if (typeof session !== 'string') return null;
    if (type === 'camera-capture') return { type, session };
    if (type !== 'camera-open' || (facing !== 'environment' && facing !== 'user')) return null;

    const validFrame = readFrame(frame);
    return validFrame && { type, session, facing, frame: validFrame };
  } catch {
    return null;
  }
}

/** 두 주소의 출처(스킴, 호스트, 포트)가 같은지 봅니다. 주소가 아니면 `false`입니다. */
export function isSameOrigin(url: string, other: string) {
  try {
    return new URL(url).origin === new URL(other).origin;
  } catch {
    return false;
  }
}

/**
 * @description 카메라 소식을 웹에 알리는, WebView에 넣을 스크립트를 만듭니다.
 *
 * @remarks
 * 사진이 다른 사이트로 넘어가지 않도록 `webUrl`과 출처가 같은 페이지에서만 이벤트를 띄웁니다.
 * @internal
 */
export function cameraEventScript(event: AppCameraEvent, webUrl: string) {
  const origin = JSON.stringify(new URL(webUrl).origin);
  const name = JSON.stringify(APP_CAMERA_EVENT);

  return `if (location.origin === ${origin}) window.dispatchEvent(new CustomEvent(${name}, { detail: ${JSON.stringify(event)} })); true;`;
}
