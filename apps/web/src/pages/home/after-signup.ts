/** 프로필 설정이 가입을 마치고 홈으로 보낼 때 `navigate('/home', { state: HOME_AFTER_SIGNUP_STATE })`로 넘깁니다. */
export const HOME_AFTER_SIGNUP_STATE = { afterSignup: true };

/** 가입을 막 마치고 들어왔는지 라우터 state로 봅니다. 그때 홈은 그룹 추가 시트(HOM-01g)를 띄웁니다. */
export function isAfterSignup(state: unknown) {
  return typeof state === 'object' && state !== null && 'afterSignup' in state;
}
