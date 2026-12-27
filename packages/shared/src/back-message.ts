/** 앱에서 Android 뒤로 가기를 누르면 웹이 `window`에서 받는 이벤트 이름 */
export const APP_BACK_EVENT = 'omica-app-back';

/**
 * @description 웹이 WebView의 `postMessage`로 앱에 보내는 뒤로 가기 메시지
 *
 * @remarks
 * `back-ready`를 받은 뒤로 앱은 뒤로 가기를 직접 처리하지 않고 `APP_BACK_EVENT`로 웹에 넘깁니다. 페이지가 새로 뜨면 다시 보냅니다.
 * `exit-app`은 더 돌아갈 화면이 없으니 앱을 끝내 달라는 요청입니다.
 * @public
 */
export interface AppBackMessage {
  type: 'back-ready' | 'exit-app';
}
