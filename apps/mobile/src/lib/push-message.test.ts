import { describe, expect, it } from 'vitest';

import { readPushRequest } from './push-message';

describe('readPushRequest', () => {
  it('권한을 물어도 되는지와 함께 푸시 토큰 요청을 꺼낸다', () => {
    expect(readPushRequest('{"type":"push-token","canAsk":true}')).toEqual({
      type: 'push-token',
      canAsk: true,
    });
    expect(readPushRequest('{"type":"push-token","canAsk":false}')).toEqual({
      type: 'push-token',
      canAsk: false,
    });
  });

  it('권한을 물어도 되는지가 없거나 참거짓이 아니면 무시한다', () => {
    expect(readPushRequest('{"type":"push-token"}')).toBeNull();
    expect(readPushRequest('{"type":"push-token","canAsk":"true"}')).toBeNull();
  });

  it('다른 요청이나 JSON이 아닌 메시지는 무시한다', () => {
    expect(readPushRequest('{"type":"session-end"}')).toBeNull();
    expect(readPushRequest('null')).toBeNull();
    expect(readPushRequest('push-token')).toBeNull();
  });
});
