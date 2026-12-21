/** 로그인 화면이 약관 동의로 보낼 때 `navigate('/terms', { state: TERMS_FROM_LOGIN_STATE })`로 넘깁니다. */
export const TERMS_FROM_LOGIN_STATE = { fromLogin: true };

/** 로그인 직후 들어왔는지 라우터 state로 봅니다. */
export function isFromLogin(state: unknown) {
  return typeof state === 'object' && state !== null && 'fromLogin' in state;
}
