import { describe, expect, it } from 'vitest';

import { createRepeatFilter, readPushRequest, toPushData } from './push-message';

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

  it('웹이 알림 화면을 열 준비가 됐다는 메시지를 꺼낸다', () => {
    expect(readPushRequest('{"type":"push-open-ready"}')).toEqual({ type: 'push-open-ready' });
  });

  it('다른 요청이나 JSON이 아닌 메시지는 무시한다', () => {
    expect(readPushRequest('{"type":"session-end"}')).toBeNull();
    expect(readPushRequest('null')).toBeNull();
    expect(readPushRequest('push-token')).toBeNull();
  });
});

describe('toPushData', () => {
  it('문자열 값만 남긴다', () => {
    expect(toPushData({ type: 'CHAT', roomId: 'room-1', messageId: 3, extra: { a: 1 } })).toEqual({
      type: 'CHAT',
      roomId: 'room-1',
    });
  });

  it('객체가 아니거나 문자열 값이 하나도 없으면 null이다', () => {
    expect(toPushData(undefined)).toBeNull();
    expect(toPushData('CHAT')).toBeNull();
    expect(toPushData({})).toBeNull();
    expect(toPushData({ count: 1 })).toBeNull();
  });
});

describe('createRepeatFilter', () => {
  it('같은 값이 시간 안에 다시 오면 거른다', () => {
    let now = 0;
    const isFirst = createRepeatFilter(2000, () => now);

    expect(isFirst('a')).toBe(true);
    now = 1999;
    expect(isFirst('a')).toBe(false);
  });

  it('시간이 지났거나 다른 값이면 거르지 않는다', () => {
    let now = 0;
    const isFirst = createRepeatFilter(2000, () => now);

    expect(isFirst('a')).toBe(true);
    expect(isFirst('b')).toBe(true);
    now = 2000;
    expect(isFirst('b')).toBe(true);
  });
});
