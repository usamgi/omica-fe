/** 약관 동의 요청. 필수 3개는 늘 `true`이고, 마케팅만 고른 대로 보냅니다. */
export interface TermsAgreementRequest {
  ageOver14: boolean;
  serviceTerms: boolean;
  privacy: boolean;
  marketing: boolean;
}
