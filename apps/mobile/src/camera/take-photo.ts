import type { CameraView } from 'expo-camera';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { centerCropRect } from '@/lib/camera-zoom';

/** 웹 카메라가 만드는 사진과 같은 크기와 화질입니다(`apps/web`의 `capture-photo.ts`). 서버가 받는 원본 상한이 2 MiB입니다. */
const MAX_LONG_EDGE = 1600;
const JPEG_QUALITY = 0.9;

/**
 * @description 한 장 찍어 화면에 보이던 부분만 담은 JPEG를 만듭니다.
 *
 * @param camera 준비를 마친 카메라
 * @param crop 미리보기를 확대한 비율. 1이면 자르지 않습니다.
 * @returns 앞에 `data:`가 붙지 않은 base64
 * @throws 찍거나 줄이지 못하면 라이브러리의 에러를 그대로 던집니다.
 * @internal
 */
export async function takePhoto(camera: CameraView, crop: number) {
  const picture = await camera.takePictureAsync({ quality: 1 });

  const rect = centerCropRect(picture.width, picture.height, crop);

  const context = ImageManipulator.manipulate(picture.uri);
  if (crop > 1) context.crop(rect);
  if (rect.height > MAX_LONG_EDGE) context.resize({ width: null, height: MAX_LONG_EDGE });
  const image = await context.renderAsync();
  const { base64 } = await image.saveAsync({
    base64: true,
    compress: JPEG_QUALITY,
    format: SaveFormat.JPEG,
  });
  if (!base64) throw new Error('사진을 base64로 만들지 못함');

  return base64;
}
