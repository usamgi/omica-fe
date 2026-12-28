/** 앱 WebView가 user agent 끝에 `OmicaApp/ios`처럼 플랫폼과 함께 붙이는 이름. 웹은 이 이름으로 앱 안에서 열렸는지, 어느 플랫폼인지 안다 */
export const APP_USER_AGENT = 'OmicaApp';

/** 첫 화면을 로고 없이 배경만 띄우는 앱이 user agent에 붙이는 이름. 이 이름이 없는 이전 앱은 로고를 이미 보여 줘서, 웹이 스플래시 모션을 건너뜁니다. */
export const APP_SPLASH_USER_AGENT = 'OmicaMotionSplash';
