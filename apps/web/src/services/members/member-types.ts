/** 약관 동의 요청. 필수 3개는 늘 `true`이고, 마케팅만 고른 대로 보냅니다. */
export interface TermsAgreementRequest {
  ageOver14: boolean;
  serviceTerms: boolean;
  privacy: boolean;
  marketing: boolean;
}

/** 가입을 마치는 요청. 프로필 설정에서 정한 닉네임입니다. */
export interface MemberCreateRequest {
  nickname: string;
}
