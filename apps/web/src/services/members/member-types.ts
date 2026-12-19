import type { SocialProvider } from '@/shared/auth/social-provider';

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

/** 내 정보 수정 요청. 바꿀 값만 보냅니다. 닉네임은 8자까지이고 이모지는 쓸 수 없습니다(`NICKNAME_INVALID`). */
export interface MyInfoUpdateRequest {
  nickname?: string;
  language?: string;
}

/** 내 정보 수정 결과. 바뀐 뒤의 닉네임과 언어입니다. */
export interface MyInfoUpdateResult {
  memberId: string;
  nickname: string;
  language: string;
}

/** 사진 달력의 하루. 사진을 올린 날만 옵니다. */
export interface PhotoCalendarDayResponse {
  /** 1~31 */
  day: number;
  thumbnailUrl: string;
  count: number;
}

/** 내 사진 달력의 한 달. 이번 달 기준 11달 전까지 읽을 수 있습니다. */
export interface PhotoCalendarResponse {
  year: number;
  /** 1~12 */
  month: number;
  /** 이 달에 올린 사진 수 */
  photoCount: number;
  days: PhotoCalendarDayResponse[];
}

/** 프로필 사진 업로드 주소 요청. 사진은 320×320, 512KB 이하입니다. */
export interface ProfileImageUploadUrlRequest {
  fileName: string;
  contentType: string;
  fileSizeBytes: number;
}

/** 프로필 사진을 올릴 저장소 주소와, 올린 뒤 저장할 키 */
export interface ProfileImageUploadUrlResponse {
  uploadUrl: string;
  objectKey: string;
  /** 주소가 유효한 초 */
  expiresIn: number;
}

/** 바뀐 프로필 사진 */
export interface ProfileImageResponse {
  profileImageUrl: string;
}

/** 내 계정에 연결된 소셜 계정 */
export interface SocialAccountResponse {
  /** 대문자 공급자 이름(`KAKAO`, `GOOGLE`) */
  provider: string;
  /** 공급자가 이메일을 주지 않았으면 `null`입니다. */
  email: string | null;
  linkedAt: string;
}

/** 연결된 소셜 계정. 공급자를 화면에서 쓰는 이름으로 바꾼 값입니다. */
export interface SocialAccount extends Omit<SocialAccountResponse, 'provider'> {
  provider: SocialProvider;
}

/** 계정 추가 연동에 쓰는 1회용 토큰 */
export interface LinkTokenResponse {
  linkToken: string;
  /** 토큰이 유효한 초(5분) */
  expiresIn: number;
}

/** 내 알림 설정. 바꿀 때도 같은 모양으로 보냅니다. */
export interface NotificationSettings {
  pushEnabled: boolean;
}
