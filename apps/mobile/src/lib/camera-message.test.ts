import { afterEach, describe, expect, it, vi } from 'vitest';

import { cameraEventScript, isSameOrigin, readCameraRequest } from './camera-message';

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

describe('isSameOrigin', () => {
  it('경로가 달라도 출처가 같으면 true다', () => {
    expect(isSameOrigin('https://omica.app/camera', 'https://omica.app')).toBe(true);
  });

  it('호스트나 스킴이 다르거나 주소가 아니면 false다', () => {
    expect(isSameOrigin('https://omica.app.evil.com', 'https://omica.app')).toBe(false);
    expect(isSameOrigin('http://omica.app', 'https://omica.app')).toBe(false);
    expect(isSameOrigin('about:blank', 'https://omica.app')).toBe(false);
    expect(isSameOrigin('', 'https://omica.app')).toBe(false);
  });
});

describe('cameraEventScript', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function runOn(origin: string) {
    const dispatchEvent = vi.fn();
    vi.stubGlobal('location', { origin });
    vi.stubGlobal('window', { dispatchEvent });
    const script = cameraEventScript(
      { type: 'photo', session: 'user-1', base64: 'abc+/=' },
      'https://omica.app/camera',
    );
    new Function(script)();

    return dispatchEvent;
  }

  it('우리 웹에서는 소식을 이벤트로 띄운다', () => {
    const [event] = runOn('https://omica.app').mock.calls[0];

    expect(event.type).toBe('omica-app-camera');
    expect(event.detail).toEqual({ type: 'photo', session: 'user-1', base64: 'abc+/=' });
  });

  it('다른 사이트에서는 아무것도 띄우지 않는다', () => {
    expect(runOn('https://evil.com')).not.toHaveBeenCalled();
  });
});
