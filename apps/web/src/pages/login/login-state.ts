/** 로그인 화면으로 넘어올 때 함께 넘기는 값입니다. */
export interface LoginPageState {
  /** 설정에서 로그아웃하고 넘어왔으면 `true`. 로그아웃 완료 팝업을 띄웁니다. */
  isLoggedOut?: boolean;
}
