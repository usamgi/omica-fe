import { ApiError, apiFetch } from '@/shared/api/api-fetch';
import type { ProviderToken } from '@/shared/api/auth-api';
import { tokenStorage, type AuthTokens } from '@/shared/auth/token-storage';
import type { SocialProvider } from '@/shared/auth/social-provider';

import type {
  LinkTokenResponse,
  MemberCreateRequest,
  MemberCreateResult,
  MyInfo,
  MyInfoUpdateRequest,
  MyInfoUpdateResult,
  NotificationSettings,
  PhotoCalendarResponse,
  ProfileImageResponse,
  ProfileImageUploadUrlRequest,
  ProfileImageUploadUrlResponse,
  SocialAccountResponse,
} from './member-types';

const CONFLICT_STATUS = 409;

/**
 * @description 닉네임과 약관 동의를 한 번에 보내 가입을 마칩니다.
 *
 * @remarks
 * 서버는 약관만 따로 저장하지 않아서, 약관 화면에서 고른 동의를 여기서 함께 보냅니다.
 * 로그인 때 받은 토큰은 가입 전 권한이라 가입 뒤 API가 403이 되므로, 가입 응답의 새 토큰으로 바꿔 둡니다.
 * 이미 가입을 마친 계정이면 409(`RESOURCE_ALREADY_EXISTS`)가 오는데, 실패가 아니라 `exists`로 돌려줍니다. 그래야 실패 토스트 없이 홈으로 보낼 수 있습니다.
 * @public
 */
export async function servCreateMember(body: MemberCreateRequest): Promise<MemberCreateResult> {
  try {
    const { accessToken, refreshToken } = await apiFetch<AuthTokens>('/api/v1/members', {
      method: 'POST',
      body,
    });
    tokenStorage.save({ accessToken, refreshToken });
    return 'created';
  } catch (error) {
    if (error instanceof ApiError && error.status === CONFLICT_STATUS) return 'exists';
    throw error;
  }
}

/**
 * @description 내 정보를 읽습니다.
 *
 * @remarks 가입을 마치지 않았으면 403, 토큰이 만료돼 재발급도 실패하면 401 `ApiError`를 던집니다.
 * @public
 */
export function servGetMyInfo(signal?: AbortSignal) {
  return apiFetch<MyInfo>('/api/v1/members/me', { signal });
}

/**
 * @description 내 닉네임이나 언어를 바꿉니다.
 * @throws {ApiError} 닉네임이 8자를 넘거나 이모지가 있으면 `NICKNAME_INVALID`
 * @public
 */
export function servUpdateMyInfo(body: MyInfoUpdateRequest) {
  return apiFetch<MyInfoUpdateResult>('/api/v1/members/me', { method: 'PATCH', body });
}

/**
 * @description 내 사진 달력의 한 달을 읽습니다. 날짜별 대표 사진과 장 수가 옵니다.
 *
 * @param month 1부터 12까지
 * @public
 */
export function servGetPhotoCalendar(year: number, month: number, signal?: AbortSignal) {
  return apiFetch<PhotoCalendarResponse>('/api/v1/members/me/photo-calendar', {
    query: { year, month },
    signal,
  });
}

/**
 * @description 프로필 사진을 올릴 저장소 주소를 받습니다.
 * @public
 */
export function servCreateProfileImageUploadUrl(body: ProfileImageUploadUrlRequest) {
  return apiFetch<ProfileImageUploadUrlResponse>('/api/v1/members/me/profile-image/upload-url', {
    method: 'POST',
    body,
  });
}

/**
 * @description 저장소에 올린 사진을 프로필 사진으로 저장합니다.
 * @public
 */
export function servUpdateProfileImage(objectKey: string) {
  return apiFetch<ProfileImageResponse>('/api/v1/members/me/profile-image', {
    method: 'PUT',
    body: { objectKey },
  });
}

/**
 * @description 프로필 사진을 지워 기본 이미지로 되돌립니다.
 * @public
 */
export function servDeleteProfileImage() {
  return apiFetch<void>('/api/v1/members/me/profile-image', { method: 'DELETE' });
}

/**
 * @description 회원을 탈퇴합니다. 서버는 7일 동안 같은 소셜 계정의 재가입을 막고 14일 뒤 완전히 지웁니다.
 * @public
 */
export function servWithdraw() {
  return apiFetch<void>('/api/v1/members/me', { method: 'DELETE' });
}

/**
 * @description 내 계정에 연결된 소셜 계정을 연결한 순서대로 읽습니다.
 * @public
 */
export function servGetSocialAccounts(signal?: AbortSignal) {
  return apiFetch<SocialAccountResponse[]>('/api/v1/members/me/social-accounts', { signal });
}

/**
 * @description 소셜 계정을 더 연결할 때 쓰는 1회용 토큰을 받습니다. 5분 안에 소셜 로그인 주소로 넘겨야 합니다.
 * @public
 */
export function servCreateLinkToken() {
  return apiFetch<LinkTokenResponse>('/api/v1/members/me/social-accounts/link-token', {
    method: 'POST',
  });
}

/**
 * @description 앱의 네이티브 SDK로 받은 공급자 토큰으로 소셜 계정을 더 연결합니다. 애플은 이 방법으로만 연결합니다.
 * @throws {ApiError} 다른 회원에 연결된 계정이면 `SOCIAL_ALREADY_LINKED`, 이메일을 받지 못하면 `EMAIL_REQUIRED`입니다. 이미 내 계정에 연결돼 있으면 성공입니다.
 * @public
 */
export function servLinkAppSocialAccount({ provider, ...body }: ProviderToken) {
  return apiFetch<void>(`/api/v1/members/me/social-accounts/${provider}`, {
    method: 'POST',
    body,
  });
}

/**
 * @description 소셜 계정 연결을 끊습니다.
 * @throws {ApiError} 마지막 남은 계정이면 `LAST_SOCIAL_ACCOUNT`입니다.
 * @param provider 끊을 공급자
 * @public
 */
export function servDeleteSocialAccount(provider: SocialProvider) {
  return apiFetch<void>(`/api/v1/members/me/social-accounts/${encodeURIComponent(provider)}`, {
    method: 'DELETE',
  });
}

/**
 * @description 내 알림 설정을 읽습니다.
 * @public
 */
export function servGetNotificationSettings(signal?: AbortSignal) {
  return apiFetch<NotificationSettings>('/api/v1/members/me/settings', { signal });
}

/**
 * @description 내 알림 설정을 바꿉니다.
 * @public
 */
export function servUpdateNotificationSettings(body: NotificationSettings) {
  return apiFetch<NotificationSettings>('/api/v1/members/me/settings', { method: 'PUT', body });
}
