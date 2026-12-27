import { coverCrop } from './cover-crop';

const segmenter = new Intl.Segmenter('ko', { granularity: 'grapheme' });
/** 이름표 뒤를 이만큼 줄였다 늘려 흐립니다. iOS WebKit의 canvas에는 흐림 필터가 없습니다. */
const BLUR_SHRINK = 12;

/**
 * @description 화면에 그려진 공유 프레임을 가로 `width`px의 canvas에 옮겨 그립니다.
 *
 * @remarks
 * DOM을 통째로 이미지로 바꾸는 라이브러리는 iOS WebKit에서 사진과 그림이 빠져, 화면에서 잰 자리에 하나씩 직접 그립니다.
 * 그리는 것은 단색 배경과 모서리, `img`, 글자뿐입니다. 프레임에 그라데이션이나 그림자를 CSS로 넣으면 이미지에 나오지 않으므로 그림 파일로 넣습니다.
 * DOM 순서대로 겹치므로 `z-index`도 쓰지 않습니다. 사진을 하나라도 못 읽으면 실패합니다.
 */
export async function drawFrame(frame: HTMLElement, width: number) {
  const imageElements = [...frame.querySelectorAll('img')];
  const loaded = await Promise.all(imageElements.map((image) => loadImage(image.src)));
  const images = new Map(imageElements.map((element, index) => [element, loaded[index]]));

  const origin = frame.getBoundingClientRect();
  const scale = width / origin.width;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = Math.round(origin.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas를 쓸 수 없어요');
  context.setTransform(scale, 0, 0, scale, -origin.left * scale, -origin.top * scale);
  context.imageSmoothingQuality = 'high';

  for (const element of [frame, ...frame.querySelectorAll<HTMLElement>('*')]) {
    const image = element instanceof HTMLImageElement ? images.get(element) : undefined;
    if (image) {
      drawImage(context, element, image);
      continue;
    }
    drawBackground(context, element);
    drawText(context, element);
  }
  return canvas;
}

async function loadImage(url: string) {
  // 화면의 img가 CORS 없이 받아 둔 캐시가 걸리면 실패하므로, 그때는 새로 받습니다.
  const response = await fetch(url).catch(() => fetch(url, { cache: 'reload' }));
  if (!response.ok) throw new Error('공유할 사진을 읽지 못했어요');

  const objectUrl = URL.createObjectURL(await response.blob());
  const image = new Image();
  image.src = objectUrl;
  await image.decode().finally(() => URL.revokeObjectURL(objectUrl));
  return image;
}

function roundedPath(element: Element) {
  const { left, top, width, height } = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  // `rounded-full`의 아주 큰 값을 그대로 주면 iOS WebKit은 모서리를 각지게 그립니다.
  const maxRadius = Math.min(width, height) / 2;
  const path = new Path2D();
  path.roundRect(
    left,
    top,
    width,
    height,
    [
      style.borderTopLeftRadius,
      style.borderTopRightRadius,
      style.borderBottomRightRadius,
      style.borderBottomLeftRadius,
    ].map((radius) => Math.min(parseFloat(radius), maxRadius)),
  );
  return path;
}

function drawImage(context: CanvasRenderingContext2D, element: Element, image: HTMLImageElement) {
  const { left, top, width, height } = element.getBoundingClientRect();
  const { naturalWidth, naturalHeight } = image;
  const crop =
    getComputedStyle(element).objectFit === 'cover'
      ? coverCrop(naturalWidth, naturalHeight, width / height)
      : { x: 0, y: 0, width: naturalWidth, height: naturalHeight };
  const figure = element.closest('figure');

  context.save();
  if (figure) context.clip(roundedPath(figure));
  context.drawImage(image, crop.x, crop.y, crop.width, crop.height, left, top, width, height);
  context.restore();
}

function drawBackground(context: CanvasRenderingContext2D, element: Element) {
  const { backgroundColor, backdropFilter } = getComputedStyle(element);
  const path = roundedPath(element);
  if (backdropFilter && backdropFilter !== 'none') blurBehind(context, element, path);
  context.fillStyle = backgroundColor;
  context.fill(path);
}

function blurBehind(context: CanvasRenderingContext2D, element: Element, path: Path2D) {
  const { left, top, width, height } = element.getBoundingClientRect();
  const { a: scale, e: offsetX, f: offsetY } = context.getTransform();
  const small = document.createElement('canvas');
  small.width = Math.ceil((width * scale) / BLUR_SHRINK);
  small.height = Math.ceil((height * scale) / BLUR_SHRINK);
  const smallContext = small.getContext('2d');
  if (!smallContext) return;

  smallContext.imageSmoothingQuality = 'high';
  smallContext.drawImage(
    context.canvas,
    left * scale + offsetX,
    top * scale + offsetY,
    width * scale,
    height * scale,
    0,
    0,
    small.width,
    small.height,
  );
  context.save();
  context.clip(path);
  context.drawImage(small, left, top, width, height);
  context.restore();
}

/** 글자마다 화면의 자리를 재서 그립니다. 자간을 canvas에서 정하지 못하는 iOS에서도 화면과 같아집니다. */
function drawText(context: CanvasRenderingContext2D, element: Element) {
  const textNodes = [...element.childNodes].filter((node) => node instanceof Text);
  if (textNodes.length === 0) return;

  const style = getComputedStyle(element);
  context.save();
  context.clip(roundedPath(element));
  context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  context.fillStyle = style.color;
  const ascent = context.measureText('가').fontBoundingBoxAscent;

  const range = document.createRange();
  for (const node of textNodes) {
    for (const { segment, index } of segmenter.segment(node.data)) {
      range.setStart(node, index);
      range.setEnd(node, index + segment.length);
      const { left, top } = range.getBoundingClientRect();
      context.fillText(segment, left, top + ascent);
    }
  }
  context.restore();
}
