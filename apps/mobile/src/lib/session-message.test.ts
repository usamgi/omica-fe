import { describe, expect, it } from 'vitest';

import { readSessionRequest } from './session-message';

describe('readSessionRequest', () => {
  it.each([
    { type: 'session-save', session: 's1', refreshToken: 'refresh-1' },
    { type: 'session-renew', session: 's1' },
    { type: 'session-end' },
  ])('$type 요청을 돌려준다', (request) => {
    expect(readSessionRequest(JSON.stringify(request))).toEqual(request);
  });

  it.each([
    '{"type":"session-save","session":"s1"}',
    '{"type":"session-save","session":"s1","refreshToken":""}',
    '{"type":"session-save","refreshToken":"refresh-1"}',
    '{"type":"session-renew"}',
    '{"type":"social-login","session":"s1","provider":"kakao"}',
    'null',
    'session-end',
  ])('모양이 맞지 않으면 무시한다: %s', (data) => {
    expect(readSessionRequest(data)).toBeNull();
  });
});
