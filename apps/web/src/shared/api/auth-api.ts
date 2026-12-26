import type { WebSocialProvider } from '@/shared/auth/social-provider';
import type { AuthTokens } from '@/shared/auth/token-storage';

import { apiFetch } from './api-fetch';

/** 로그인하고 받은 토큰과 가입 상태 */
export interface LoginResult extends AuthTokens {
  isNewMember: boolean;
  memberId: string;
  signupStep: string;
  rejoinAvailableAt: string | null;
}

/**
 * 소셜 로그인을 시작하는 백엔드 주소. 브라우저를 이 주소로 보내면 카카오·Google 로그인을 거쳐 `/oauth/callback`으로 돌아옵니다.
 * `redirect`로 지금 사이트 주소를 넘겨 로컬과 배포 사이트가 각자 자기 주소로 돌아옵니다. 서버 허용 목록에 없는 주소면 서버 기본값으로 돌아갑니다.
 */
export function getSocialLoginUrl(provider: WebSocialProvider) {
  return socialAuthorizationUrl(provider, {});
}

/**
 * 로그인한 계정에 소셜 계정을 더 연결하는 백엔드 주소. 로그인 토큰을 만들지 않고 연결만 한 뒤 `/oauth/callback?linkResult=...&provider=...`으로 돌아옵니다.
 * @param linkToken `servCreateLinkToken`으로 받은 1회용 토큰
 */
export function getSocialLinkUrl(provider: WebSocialProvider, linkToken: string) {
  return socialAuthorizationUrl(provider, { link: linkToken });
}

function socialAuthorizationUrl(provider: WebSocialProvider, params: Record<string, string>) {
  const query = new URLSearchParams({ ...params, redirect: window.location.origin });
  return `${import.meta.env.VITE_API_BASE_URL}/oauth2/authorization/${provider}?${query.toString()}`;
}

/** 소셜 로그인 뒤 받은 일회용 코드를 토큰으로 바꿉니다. */
export function exchangeLoginCode(code: string) {
  return apiFetch<LoginResult>('/api/v1/auth/exchange', {
    method: 'POST',
    body: { code },
    auth: false,
  });
}

/** 앱의 네이티브 SDK가 받은 공급자 토큰 */
export type ProviderToken =
  | { provider: 'kakao'; accessToken: string }
  | { provider: 'google'; idToken: string }
  | { provider: 'apple'; identityToken: string; authorizationCode: string };

/**
 * 앱의 네이티브 SDK로 받은 공급자 토큰을 우리 토큰으로 바꿉니다.
 * @throws {ApiError} `EMAIL_REQUIRED`는 새 회원인데 이메일을 받지 못했을 때입니다.
 */
export function loginWithProviderToken({ provider, ...body }: ProviderToken) {
  return apiFetch<LoginResult>(`/api/v1/auth/social/${provider}`, {
    method: 'POST',
    body,
    auth: false,
  });
}
