import { describe, expect, it } from 'vitest';

import { ApiError } from './api-fetch';
import { shouldRetryQuery } from './query-client';

describe('shouldRetryQuery', () => {
  it('네트워크 실패와 429와 5xx는 한 번만 다시 한다', () => {
    const networkError = new ApiError(0, '', { code: 'NETWORK_ERROR' });

    expect(shouldRetryQuery(0, networkError)).toBe(true);
    expect(shouldRetryQuery(1, networkError)).toBe(false);
    expect(shouldRetryQuery(0, new ApiError(429, '', { code: 'RATE_LIMIT_EXCEEDED' }))).toBe(true);
    expect(shouldRetryQuery(0, new ApiError(503, '', { code: 'DEPENDENCY_UNAVAILABLE' }))).toBe(
      true,
    );
  });

  it('다시 해도 같은 4xx는 다시 하지 않는다', () => {
    expect(shouldRetryQuery(0, new ApiError(404, '', { code: 'RESOURCE_NOT_FOUND' }))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError(401, '', { code: 'AUTHENTICATION_REQUIRED' }))).toBe(
      false,
    );
  });
});
