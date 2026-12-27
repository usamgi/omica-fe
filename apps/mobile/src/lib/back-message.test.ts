import { describe, expect, it } from 'vitest';

import { readBackMessage } from './back-message';

describe('readBackMessage', () => {
  it('뒤로 가기 메시지를 꺼낸다', () => {
    expect(readBackMessage('{"type":"back-ready"}')).toEqual({ type: 'back-ready' });
    expect(readBackMessage('{"type":"exit-app"}')).toEqual({ type: 'exit-app' });
  });

  it('모르는 종류이거나 객체가 아니면 무시한다', () => {
    expect(readBackMessage('{"type":"status-bar","style":"dark"}')).toBeNull();
    expect(readBackMessage('null')).toBeNull();
    expect(readBackMessage('exit-app')).toBeNull();
  });
});
