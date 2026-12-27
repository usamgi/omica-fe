import { isInApp } from '@/shared/lib/app-env';

import { hasAppShare, shareImageInApp } from './app-share';
import { drawFrame } from './draw-frame';

/** 프레임 크기가 달라도 저장 이미지의 가로는 늘 이 값입니다. */
const IMAGE_WIDTH = 1080;

/** 공유창도 다운로드도 못 여는 이전 Android 앱이라 앱을 업데이트해야 공유할 수 있습니다. */
export class AppUpdateRequiredError extends Error {}

/**
 * @description 공유 프레임을 PNG 한 장으로 만들어 기기 공유창을 엽니다.
 *
 * @remarks
 * 앱에서는 이미지를 앱에 넘겨 공유창을 엽니다. 파일 공유를 못 하는 브라우저(PC 일부)에서는 이미지를 내려받습니다.
 * 브라우저에서 사용자가 공유창을 닫으면 `AbortError`로 끝납니다.
 * 화면에서 스크롤되어 가려진 부분까지 한 장에 담습니다.
 * @throws {AppUpdateRequiredError} 공유 기능이 없는 이전 앱일 때
 */
export async function shareCardImage(card: HTMLElement, fileName: string) {
  const canvas = await drawFrame(card, IMAGE_WIDTH);

  if (hasAppShare(navigator.userAgent)) {
    // Android WebView의 toBlob은 화면이 한가할 때 나눠 처리해 몇 초씩 걸린다
    const base64 = canvas.toDataURL('image/png').split(',')[1];
    if (!base64) throw new Error('공유 카드 이미지를 만들지 못했어요');
    await shareImageInApp(base64);
    return;
  }

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('공유 카드 이미지를 만들지 못했어요');
  const file = new File([blob], fileName, { type: 'image/png' });

  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file] });
    return;
  }

  if (isInApp(navigator.userAgent)) throw new AppUpdateRequiredError();

  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
