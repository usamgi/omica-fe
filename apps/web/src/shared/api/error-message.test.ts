import { describe, expect, it } from 'vitest';

import { ApiError } from './api-fetch';
import { DEFAULT_ERROR_MESSAGE, getErrorMessage, isRetryableError } from './error-message';

describe('getErrorMessage', () => {
  it('화면이 정한 코드는 서버 문구 대신 정한 문구를 쓴다', () => {
    const error = new ApiError(400, '오늘의 미션에만 사진을 올릴 수 있습니다.', {
      code: 'MISSION_NOT_TODAY',
    });

    expect(getErrorMessage(error)).toBe('날짜가 바뀌었어요. 오늘의 키워드로 다시 찍어 주세요');
  });

  it('서버에 닿지 못했으면 연결 문구를 쓴다', () => {
    expect(getErrorMessage(new ApiError(0, '', { code: 'NETWORK_ERROR' }))).toBe(
      '연결이 불안정해요. 다시 시도해 주세요',
    );
  });

  it('그 밖의 4xx는 서버가 준 사용자용 문구를 쓴다', () => {
    const error = new ApiError(409, '미션방의 최대 인원에 도달했습니다.', { code: 'ROOM_FULL' });

    expect(getErrorMessage(error)).toBe('미션방의 최대 인원에 도달했습니다.');
  });

  it('4xx라도 서버 문구가 비어 있으면 기본 문구를 쓴다', () => {
    expect(getErrorMessage(new ApiError(401, '', { code: 'AUTHENTICATION_REQUIRED' }))).toBe(
      DEFAULT_ERROR_MESSAGE,
    );
  });

  it('서버 오류(5xx)는 서버 문구를 숨기고 기본 문구를 쓴다', () => {
    const error = new ApiError(500, '서버 내부 오류가 발생했습니다.', {
      code: 'INTERNAL_SERVER_ERROR',
    });

    expect(getErrorMessage(error)).toBe(DEFAULT_ERROR_MESSAGE);
  });

  it('모양을 모르는 응답(UNKNOWN)은 기본 문구를 쓴다', () => {
    expect(getErrorMessage(new ApiError(400, 'Bad Request', { code: 'UNKNOWN' }))).toBe(
      DEFAULT_ERROR_MESSAGE,
    );
  });

  it('ApiError가 아닌 에러는 원문 대신 기본 문구를 쓴다', () => {
    expect(
      getErrorMessage(new TypeError("Cannot read properties of undefined (reading 'word')")),
    ).toBe(DEFAULT_ERROR_MESSAGE);
    expect(getErrorMessage('문자열')).toBe(DEFAULT_ERROR_MESSAGE);
  });
});

describe('isRetryableError', () => {
  it('서버에 닿지 못함, 429, 5xx는 다시 해 볼 만하다', () => {
    expect(isRetryableError(new ApiError(0, '', { code: 'NETWORK_ERROR' }))).toBe(true);
    expect(isRetryableError(new ApiError(429, '', { code: 'RATE_LIMIT_EXCEEDED' }))).toBe(true);
    expect(isRetryableError(new ApiError(503, '', { code: 'DEPENDENCY_UNAVAILABLE' }))).toBe(true);
  });

  it('429가 아닌 4xx와 ApiError가 아닌 에러는 다시 해도 같다', () => {
    expect(isRetryableError(new ApiError(404, '', { code: 'RESOURCE_NOT_FOUND' }))).toBe(false);
    expect(isRetryableError(new ApiError(400, '', { code: 'INVALID_INPUT_VALUE' }))).toBe(false);
    expect(isRetryableError(new TypeError('x'))).toBe(false);
  });
});
