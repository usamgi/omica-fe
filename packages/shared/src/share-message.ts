/** 기기 공유창으로 이미지를 공유할 수 있는 앱이 user agent에 붙이는 이름. 이 이름이 없는 이전 Android 앱에서는 이미지를 공유할 수 없습니다. */
export const APP_SHARE_USER_AGENT = 'OmicaNativeShare';

/** 앱이 보낸 `AppShareEvent`를 웹이 `window`에서 받는 이벤트 이름 */
export const APP_SHARE_EVENT = 'omica-app-share';

/**
 * @description 웹이 WebView의 `postMessage`로 앱에 보내는 이미지 공유 요청
 *
 * @remarks
 * `base64`는 앞에 `data:`가 붙지 않은 PNG입니다. 공유창이 떠 있는 동안 다시 보낸 요청은 앱이 무시합니다.
 * @public
 */
export interface ShareImageRequest {
  type: 'share-image';
  base64: string;
}

/**
 * @description 앱이 웹에 보내는 공유 결과
 *
 * @remarks
 * `closed`는 공유창이 닫혔다는 뜻입니다. 보냈는지 취소했는지는 알 수 없습니다.
 * @public
 */
export interface AppShareEvent {
  type: 'closed' | 'failed';
}
