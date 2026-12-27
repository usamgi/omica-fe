import { afterEach, describe, expect, it, vi } from 'vitest';

import { isSameOrigin, webEventScript } from './web-message';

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

describe('webEventScript', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function runOn(origin: string) {
    const dispatchEvent = vi.fn();
    vi.stubGlobal('location', { origin });
    vi.stubGlobal('window', { dispatchEvent });
    const script = webEventScript(
      'omica-app-camera',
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
