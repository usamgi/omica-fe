import { toBlob } from 'html-to-image';

/**
 * @description 공유 카드를 PNG 한 장으로 만들어 기기 공유창을 엽니다.
 *
 * @remarks
 * 파일 공유를 못 하는 브라우저(PC 일부)에서는 이미지를 내려받습니다. 사용자가 공유창을 닫으면 `AbortError`로 끝납니다.
 * 선명하게 저장되도록 화면 크기의 3배로 그립니다.
 */
export async function shareCardImage(card: HTMLElement, fileName: string) {
  const restoreFills = inlineSvgFills(card);
  const blob = await toBlob(card, { pixelRatio: 3 }).finally(restoreFills);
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

/**
 * html-to-image는 SVG 안쪽을 스타일 없이 복사해서, class로 칠한 로고 색이 이미지에서 빠집니다.
 * 그리는 동안만 계산된 색을 직접 적고, 되돌리는 함수를 돌려줍니다.
 */
function inlineSvgFills(root: HTMLElement) {
  const shapes = [...root.querySelectorAll<SVGElement>('svg *')];
  const previousStyles = shapes.map((shape) => shape.getAttribute('style'));
  for (const shape of shapes) shape.style.fill = getComputedStyle(shape).fill;

  return () =>
    shapes.forEach((shape, index) => {
      const previous = previousStyles[index];
      if (previous === null) shape.removeAttribute('style');
      else shape.setAttribute('style', previous);
    });
}
