const ACCESS_TOKEN_KEY = 'omica.accessToken';
const REFRESH_TOKEN_KEY = 'omica.refreshToken';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

/**
 * 로그인 토큰 보관함. access, refresh 토큰을 모두 localStorage에 둡니다.
 *
 * @remarks
 * 프리런칭은 휴대폰 브라우저로 열어 네이티브 저장소가 없습니다. 새로고침이나 링크로 연 새 탭에서도
 * 재발급 없이 로그인이 이어지도록 localStorage에 둡니다. 브라우저를 닫아도 남고 페이지 스크립트가 읽을 수 있으므로,
 * 앱(보안 저장소)이나 httpOnly 쿠키로 옮길 때는 이 파일만 고칩니다.
 */
export const tokenStorage = {
  getAccessToken: () => localStorage.getItem(ACCESS_TOKEN_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_TOKEN_KEY),
  save(tokens: AuthTokens) {
    localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  },
  clear() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};
