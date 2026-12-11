import { APP_USER_AGENT } from '@mission/shared';

/**
 * @description 파일 입력의 `capture`로 기기 카메라를 바로 열 수 있는 환경인지
 *
 * @remarks
 * 앱 WebView와 터치가 주 입력인 모바일 브라우저는 `capture`를 따라 카메라를 엽니다. 데스크톱 브라우저는 `capture`를 무시하고 파일 선택 창을 띄우므로 웹캠 촬영 화면을 따로 씁니다.
 * @param userAgent 브라우저의 `navigator.userAgent`
 * @param isCoarsePointer 주 입력이 손가락이면 `true`(`(pointer: coarse)`)
 * @internal
 */
export function canOpenDeviceCamera(userAgent: string, isCoarsePointer: boolean) {
  return userAgent.includes(APP_USER_AGENT) || isCoarsePointer;
}
