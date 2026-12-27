/** 사진 자르기 칸의 가로세로 비율(370×493) */
export const VIEWFINDER_RATIO = 370 / 493;
/** 칸 폭에 대한 원 지름의 비율(260/370) */
export const CIRCLE_TO_VIEWFINDER_WIDTH = 260 / 370;

/** 서버가 받는 프로필 사진 크기 */
const PROFILE_IMAGE_SIZE = 320;
/** 서버가 받는 프로필 사진 용량 상한 */
const MAX_PROFILE_IMAGE_BYTES = 512 * 1024;
/** 320px JPEG는 이 화질에서도 보통 100KB 안쪽이라 상한에 한참 못 미칩니다. */
const JPEG_QUALITY = 0.9;

/** 원본 사진에서 잘라 낼 정사각형 */
export interface SquareCrop {
  x: number;
  y: number;
  size: number;
}

/**
 * @description 자르기 칸의 원이 처음 덮는 정사각형을 원본 사진 픽셀로 계산합니다.
 *
 * @remarks
 * 사진은 비율을 지켜 칸 안에 들어가고 원은 칸 가운데라, 원은 사진 가운데에 있습니다.
 * 칸보다 납작한 사진은 칸 폭에, 길쭉한 사진은 칸 높이에 맞춰집니다. 아주 납작한 사진처럼 원이 사진 밖으로 나가면 사진 안에 드는 만큼만 자릅니다.
 * @internal
 */
export function profileCropRect(width: number, height: number): SquareCrop {
  const isTallerThanViewfinder = width / height < VIEWFINDER_RATIO;
  const viewfinderWidth = isTallerThanViewfinder ? height * VIEWFINDER_RATIO : width;
  const size = Math.min(viewfinderWidth * CIRCLE_TO_VIEWFINDER_WIDTH, width, height);

  return { x: (width - size) / 2, y: (height - size) / 2, size };
}

/**
 * @description 고른 사진에서 원 안을 잘라 320×320 JPEG로 만듭니다.
 *
 * @param photoUrl 자르기 화면에 띄운 사진 주소
 * @param crop 원이 덮는 정사각형(원본 사진 픽셀)
 * @throws 사진을 읽거나 그리지 못하거나, 만든 사진이 512KB를 넘으면 `Error`
 * @internal
 */
export async function cropProfilePhoto(photoUrl: string, crop: SquareCrop): Promise<Blob> {
  const bitmap = await createImageBitmap(await (await fetch(photoUrl)).blob());

  const canvas = document.createElement('canvas');
  canvas.width = PROFILE_IMAGE_SIZE;
  canvas.height = PROFILE_IMAGE_SIZE;

  try {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('canvas 2d context unavailable');

    const { x, y, size } = crop;
    context.drawImage(bitmap, x, y, size, size, 0, 0, PROFILE_IMAGE_SIZE, PROFILE_IMAGE_SIZE);
  } finally {
    bitmap.close();
  }

  const photo = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('profile photo encode failed'))),
      'image/jpeg',
      JPEG_QUALITY,
    );
  });
  if (photo.size > MAX_PROFILE_IMAGE_BYTES) throw new Error('profile photo too large');

  return photo;
}
