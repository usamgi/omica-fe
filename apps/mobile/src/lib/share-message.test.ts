import { describe, expect, it } from 'vitest';

import { readShareImage } from './share-message';

describe('readShareImage', () => {
  it('이미지 공유 요청이면 이미지를 돌려준다', () => {
    expect(readShareImage('{"type":"share-image","base64":"iVBORw0="}')).toBe('iVBORw0=');
  });

  it('다른 종류의 메시지면 무시한다', () => {
    expect(readShareImage('{"type":"camera-close","base64":"iVBORw0="}')).toBeNull();
  });

  it('이미지가 없거나 비었거나 문자열이 아니면 무시한다', () => {
    expect(readShareImage('{"type":"share-image"}')).toBeNull();
    expect(readShareImage('{"type":"share-image","base64":""}')).toBeNull();
    expect(readShareImage('{"type":"share-image","base64":1}')).toBeNull();
  });

  it('JSON이 아니거나 객체가 아니면 무시한다', () => {
    expect(readShareImage('share-image')).toBeNull();
    expect(readShareImage('null')).toBeNull();
    expect(readShareImage('')).toBeNull();
  });
});
