import { hasAppSession, saveAppSession } from './app-session';

const ACCESS_TOKEN_KEY = 'omica.accessToken';
const REFRESH_TOKEN_KEY = 'omica.refreshToken';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

let appAccessToken: string | null = null;

function clearLocalStorage() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

/**
 * 로그인 토큰 보관함. 어디서 열렸는지에 따라 두는 곳이 다릅니다.
 *
 * @remarks
 * 앱(`hasAppSession`)에서는 refresh 토큰을 기기의 보안 저장소에 맡기고 access 토큰만 메모리에 둡니다. 페이지를 새로 열면 access 토큰이 사라지므로 앱에서 다시 받습니다.
 * 브라우저와 이전 앱에서는 맡길 곳이 없어 둘 다 localStorage에 둡니다.
 */
export const tokenStorage = {
  getAccessToken: () => (hasAppSession() ? appAccessToken : localStorage.getItem(ACCESS_TOKEN_KEY)),
  /** 앱에서는 이전 앱이 남겨 아직 보안 저장소로 옮기지 않은 토큰만 나옵니다. */
  getRefreshToken: () => localStorage.getItem(REFRESH_TOKEN_KEY),
  save({ accessToken, refreshToken }: AuthTokens) {
    if (hasAppSession()) {
      appAccessToken = accessToken;
      clearLocalStorage();
      saveAppSession(refreshToken);
      return;
    }
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  },
  /** 앱에서 access 토큰만 새로 받았을 때 씁니다. */
  setAppAccessToken(accessToken: string) {
    appAccessToken = accessToken;
  },
  /** 웹에 있는 토큰만 비웁니다. 앱에 맡긴 토큰은 `endAppSession`이 지웁니다. */
  clear() {
    appAccessToken = null;
    clearLocalStorage();
  },
};
