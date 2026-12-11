import { describe, expect, it } from 'vitest';

import { canOpenDeviceCamera } from './device-camera';

const DESKTOP_CHROME =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';

describe('canOpenDeviceCamera', () => {
  it('앱 WebView면 기기 카메라를 연다', () => {
    expect(canOpenDeviceCamera(`${DESKTOP_CHROME} OmicaApp/ios`, false)).toBe(true);
  });

  it('손가락이 주 입력인 모바일 브라우저면 기기 카메라를 연다', () => {
    expect(
      canOpenDeviceCamera('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', true),
    ).toBe(true);
  });

  it('마우스가 주 입력인 데스크톱 브라우저면 웹캠 촬영 화면을 쓴다', () => {
    expect(canOpenDeviceCamera(DESKTOP_CHROME, false)).toBe(false);
  });
});
