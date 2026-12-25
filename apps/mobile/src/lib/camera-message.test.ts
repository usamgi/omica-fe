import { describe, expect, it } from 'vitest';

import { readCameraRequest } from './camera-message';

const frame = { x: 16, y: 150, width: 366, height: 488, radius: 30 };
const open = { type: 'camera-open', session: 'environment-0', facing: 'environment', frame };

describe('readCameraRequest', () => {
  it('모양이 맞는 요청을 돌려준다', () => {
    const capture = { type: 'camera-capture', session: 'environment-0' };

    expect(readCameraRequest(JSON.stringify(open))).toEqual(open);
    expect(readCameraRequest(JSON.stringify(capture))).toEqual(capture);
    expect(readCameraRequest('{"type":"camera-close"}')).toEqual({ type: 'camera-close' });
  });

  it('자리의 값이 빠졌거나 크기가 0이면 무시한다', () => {
    expect(readCameraRequest(JSON.stringify({ ...open, frame: undefined }))).toBeNull();
    expect(readCameraRequest(JSON.stringify({ ...open, frame: { ...frame, x: '16' } }))).toBeNull();
    expect(
      readCameraRequest(JSON.stringify({ ...open, frame: { ...frame, width: 0 } })),
    ).toBeNull();
  });

  it('모르는 종류, 모르는 방향, session이 없는 요청은 무시한다', () => {
    expect(readCameraRequest('{"type":"status-bar","style":"light"}')).toBeNull();
    expect(readCameraRequest(JSON.stringify({ ...open, facing: 'left' }))).toBeNull();
    expect(readCameraRequest('{"type":"camera-capture"}')).toBeNull();
  });

  it('JSON이 아니거나 객체가 아니면 무시한다', () => {
    expect(readCameraRequest('camera-close')).toBeNull();
    expect(readCameraRequest('null')).toBeNull();
    expect(readCameraRequest('')).toBeNull();
  });
});
