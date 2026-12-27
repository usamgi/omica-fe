/** 상태 표시줄 글자색. `light`는 어두운 화면 위의 밝은 글자, `dark`는 밝은 화면 위의 어두운 글자입니다. */
export type StatusBarStyle = 'light' | 'dark';

/** 웹이 WebView의 `postMessage`로 앱에 보내는 상태 표시줄 글자색 */
export interface StatusBarMessage {
  type: 'status-bar';
  style: StatusBarStyle;
}
