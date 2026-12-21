import { describe, expect, it } from 'vitest';

import { formatNoticeDate } from './format-notice-date';

describe('formatNoticeDate', () => {
  it('연, 월, 일을 점으로 잇고 한 자리 월과 일은 앞에 0을 붙인다', () => {
    const createdAt = new Date(2027, 1, 7, 10, 0).toISOString();

    expect(formatNoticeDate(createdAt)).toBe('2027.02.07');
  });

  it('기기 시간대의 날짜로 쓴다', () => {
    const createdAt = new Date(2027, 1, 27, 23, 59).toISOString();

    expect(formatNoticeDate(createdAt)).toBe('2027.02.27');
  });
});
