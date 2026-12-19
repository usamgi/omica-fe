import type { ServerSocialProvider } from '@/shared/auth/social-provider';
import type { AuthTokens } from '@/shared/auth/token-storage';

import { apiFetch } from './api-fetch';

/** 로그인 코드를 바꿔 받은 토큰과 가입 상태 */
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
export function getSocialLoginUrl(provider: ServerSocialProvider) {
  return socialAuthorizationUrl(provider, {});
}

/**
 * 로그인한 계정에 소셜 계정을 더 연결하는 백엔드 주소. 로그인 토큰을 만들지 않고 연결만 한 뒤 `/oauth/callback?linkResult=...&provider=...`으로 돌아옵니다.
 * @param linkToken `servCreateLinkToken`으로 받은 1회용 토큰
 */
export function getSocialLinkUrl(provider: ServerSocialProvider, linkToken: string) {
  return socialAuthorizationUrl(provider, { link: linkToken });
}

function socialAuthorizationUrl(provider: ServerSocialProvider, params: Record<string, string>) {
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
