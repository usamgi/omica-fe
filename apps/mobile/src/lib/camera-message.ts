import type { CameraFrame, CameraRequest } from '@mission/shared';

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
