/** 피드백 보내기에서 여는 구글폼 주소. 공개 링크라 환경변수가 아니라 코드에 둡니다. */
const FEEDBACK_FORM_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSfIEfCRZ0hLo59g0VR51_w8-H_MChIUEd1PBLjY9cpKHpIpPw/viewform';

/**
 * @description 피드백 구글폼을 새 창으로 엽니다.
 *
 * @remarks
 * 브라우저에서는 새 탭으로 열립니다. 앱(WebView)에서는 앱이 새 창 열기를 받아 기기 기본 브라우저로 엽니다(`apps/mobile`의 `onOpenWindow`).
 */
export function openFeedbackForm() {
  window.open(FEEDBACK_FORM_URL, '_blank', 'noopener,noreferrer');
}
