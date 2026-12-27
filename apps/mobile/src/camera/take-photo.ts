import { PHOTO_JPEG_QUALITY, PHOTO_MAX_LONG_EDGE } from '@mission/shared';
import type { CameraCapturedPicture, CameraView } from 'expo-camera';
import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { centerCropRect } from '@/lib/camera-zoom';

/**
 * @description 라이브러리가 앱 캐시에 남긴 사진 파일을 지웁니다. 지우지 않으면 보내지 않은 사진까지 기기에 쌓입니다.
 *
 * @remarks
 * 지우지 못해도 던지지 않습니다. 캐시는 OS도 비우므로, 정리에 실패했다고 잘 찍힌 사진을 버리지 않습니다.
 */
function deleteTemporaryFile(uri: string) {
  try {
    new File(uri).delete();
  } catch (error) {
    console.warn('임시 사진 파일을 지우지 못함', error);
  }
}

/** 가운데를 `crop`만큼 잘라 내고, 웹 카메라가 만드는 사진과 같은 크기와 화질로 줄입니다. */
async function toUploadJpeg({ uri, width, height }: CameraCapturedPicture, crop: number) {
  const rect = centerCropRect(width, height, crop);

  const context = ImageManipulator.manipulate(uri);
  if (rect.width < width || rect.height < height) context.crop(rect);
  if (rect.height > PHOTO_MAX_LONG_EDGE) {
    context.resize({ width: null, height: PHOTO_MAX_LONG_EDGE });
  }

  const image = await context.renderAsync();
  return image.saveAsync({
    base64: true,
    compress: PHOTO_JPEG_QUALITY,
    format: SaveFormat.JPEG,
  });
}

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

  try {
    const { uri, base64 } = await toUploadJpeg(picture, crop);
    deleteTemporaryFile(uri);
    if (!base64) throw new Error('사진을 base64로 만들지 못함');

    return base64;
  } finally {
    deleteTemporaryFile(picture.uri);
  }
}
