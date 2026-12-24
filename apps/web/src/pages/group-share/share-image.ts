import { drawFrame } from './draw-frame';

/** 프레임 크기가 달라도 저장 이미지의 가로는 늘 이 값입니다. */
const IMAGE_WIDTH = 1080;

/**
 * @description 공유 프레임을 PNG 한 장으로 만들어 기기 공유창을 엽니다.
 *
 * @remarks
 * 파일 공유를 못 하는 브라우저(PC 일부)에서는 이미지를 내려받습니다. 사용자가 공유창을 닫으면 `AbortError`로 끝납니다.
 * 화면에서 스크롤되어 가려진 부분까지 한 장에 담습니다.
 */
export async function shareCardImage(card: HTMLElement, fileName: string) {
  const canvas = await drawFrame(card, IMAGE_WIDTH);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('공유 카드 이미지를 만들지 못했어요');
  const file = new File([blob], fileName, { type: 'image/png' });

  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file] });
    return;
  }

  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
