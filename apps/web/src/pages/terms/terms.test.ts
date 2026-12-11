import { describe, expect, it } from 'vitest';

import {
  agreeTerm,
  findTermWithDetail,
  hasAgreedRequired,
  isAllAgreed,
  toggleAllTerms,
  toggleTerm,
  toTermsAgreementRequest,
} from './terms';

describe('hasAgreedRequired', () => {
  it('아무것도 동의하지 않으면 다음으로 갈 수 없다', () => {
    expect(hasAgreedRequired([])).toBe(false);
  });

  it('필수 3개 중 하나라도 빠지면 다음으로 갈 수 없다', () => {
    expect(hasAgreedRequired(['age', 'service', 'marketing'])).toBe(false);
  });

  it('선택 항목 없이 필수 3개만 동의해도 다음으로 갈 수 있다', () => {
    expect(hasAgreedRequired(['age', 'service', 'privacy'])).toBe(true);
  });
});

describe('isAllAgreed', () => {
  it('필수만 동의하면 모두 동의가 아니다', () => {
    expect(isAllAgreed(['age', 'service', 'privacy'])).toBe(false);
  });

  it('선택까지 4개 모두 동의하면 모두 동의다', () => {
    expect(isAllAgreed(['marketing', 'privacy', 'service', 'age'])).toBe(true);
  });
});

describe('toggleTerm', () => {
  it('동의하지 않은 항목은 동의하고, 동의한 항목은 푼다', () => {
    expect(toggleTerm(['age'], 'service')).toEqual(['age', 'service']);
    expect(toggleTerm(['age', 'service'], 'age')).toEqual(['service']);
  });
});

describe('toggleAllTerms', () => {
  it('일부만 동의했으면 전부 동의한다', () => {
    expect(toggleAllTerms(['age'])).toEqual(['age', 'service', 'privacy', 'marketing']);
  });

  it('모두 동의했으면 전부 푼다', () => {
    expect(toggleAllTerms(['age', 'service', 'privacy', 'marketing'])).toEqual([]);
  });
});

describe('agreeTerm', () => {
  it('동의하지 않은 항목은 동의한다', () => {
    expect(agreeTerm(['age'], 'service')).toEqual(['age', 'service']);
  });

  it('이미 동의한 항목은 풀지 않고 그대로 둔다', () => {
    expect(agreeTerm(['age', 'service'], 'service')).toEqual(['age', 'service']);
  });
});

describe('findTermWithDetail', () => {
  it('상세가 있는 항목은 상세 제목과 함께 찾는다', () => {
    expect(findTermWithDetail('privacy')?.detail.title).toBe('개인정보처리방침');
  });

  it('상세가 없는 항목, 없는 id, 빈 값이면 찾지 못한다', () => {
    expect(findTermWithDetail('age')).toBeUndefined();
    expect(findTermWithDetail('unknown')).toBeUndefined();
    expect(findTermWithDetail(undefined)).toBeUndefined();
  });
});

describe('toTermsAgreementRequest', () => {
  it('필수만 동의하면 마케팅은 false로 보낸다', () => {
    expect(toTermsAgreementRequest(['age', 'service', 'privacy'])).toEqual({
      ageOver14: true,
      serviceTerms: true,
      privacy: true,
      marketing: false,
    });
  });

  it('마케팅까지 동의하면 모두 true로 보낸다', () => {
    expect(toTermsAgreementRequest(['marketing', 'privacy', 'service', 'age'])).toEqual({
      ageOver14: true,
      serviceTerms: true,
      privacy: true,
      marketing: true,
    });
  });
});
