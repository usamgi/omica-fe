/** 가입할 때 함께 보내는 약관 동의. 필수 3개는 늘 `true`이고, 마케팅만 고른 대로 보냅니다. */
export interface MemberTerms {
  age: boolean;
  service: boolean;
  privacy: boolean;
  marketing: boolean;
}

/** 가입을 마치는 요청. 프로필 설정의 닉네임과 약관 화면에서 고른 동의를 한 번에 보냅니다. */
export interface MemberCreateRequest {
  nickname: string;
  language: string;
  terms: MemberTerms;
}

/** 가입 결과. `created` 새로 가입함, `exists` 이 계정은 이미 가입을 마침 */
export type MemberCreateResult = 'created' | 'exists';

/** 내 정보. 가입을 마친 회원만 받습니다(가입 전이면 403). */
export interface MyInfo {
  memberId: string;
  nickname: string;
  language: string;
  profileImageUrl: string | null;
  photoCount: number;
  roomCount: number;
  createdAt: string;
}
