import type { CameraView } from 'expo-camera';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { centerCropRect } from '@/lib/camera-zoom';

/** 웹 카메라가 만드는 사진과 같은 크기와 화질입니다(`apps/web`의 `capture-photo.ts`). 서버가 받는 원본 상한이 2 MiB입니다. */
const MAX_LONG_EDGE = 1600;
const JPEG_QUALITY = 0.9;

/** 한 장 찍어, 미리보기를 확대한 비율(`crop`)만큼 가운데를 잘라 내고 긴 변 1600px 이하의 JPEG로 줄이고 base64로 돌려줍니다. 찍거나 줄이지 못하면 던집니다. */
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
