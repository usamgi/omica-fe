import { servGetMyInfo } from '@/services/members/member-services';
import { ApiError } from '@/shared/api/api-fetch';
import { tokenStorage } from '@/shared/auth/token-storage';

const FORBIDDEN_STATUS = 403;
const UNAUTHORIZED_STATUS = 401;

/**
 * @description 앱을 열었을 때 갈 화면을 내 정보 조회로 정합니다.
 *
 * @remarks
 * 토큰이 없으면 부르지 않고 로그인입니다. 조회가 되면 홈, 403이면 가입 전이라 약관부터, 401이면 재발급까지 실패한 것이라 로그인입니다.
 * 서버는 약관과 닉네임 사이의 중간 상태를 저장하지 않으므로 가입 전이면 늘 약관에서 시작합니다.
 * 네트워크·서버 오류처럼 지금은 알 수 없으면 홈으로 보내, 홈의 실패 화면에서 다시 시도하게 합니다.
 */
export async function resolveStartPath() {
  if (!tokenStorage.getAccessToken() && !tokenStorage.getRefreshToken()) return '/login';

  try {
    await servGetMyInfo();
    return '/home';
  } catch (error) {
    if (!(error instanceof ApiError)) return '/home';
    if (error.status === FORBIDDEN_STATUS) return '/terms';
    if (error.status === UNAUTHORIZED_STATUS) return '/login';
    return '/home';
  }
}
