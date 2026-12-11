/** 홈과 그룹의 작은 칸에 쓰는 크기. 서버가 받는 썸네일 상한(512 KiB)보다 한참 작게 나옵니다. */
const THUMBNAIL_LONG_EDGE = 400;
/** 작은 칸에서는 0.9(원본)와 차이가 보이지 않아 용량을 줄이는 쪽을 골랐습니다. */
const THUMBNAIL_QUALITY = 0.8;

/** 서버가 받는 원본 상한. 넘으면 업로드 주소부터 거절합니다. */
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
/** 서버가 받는 썸네일 상한 */
const MAX_THUMBNAIL_BYTES = 512 * 1024;

/**
 * @description 긴 변을 400px에 맞춘 썸네일 크기. 원본이 더 작으면 키우지 않습니다.
 * @internal
 */
export function thumbnailSize(width: number, height: number) {
  const scale = Math.min(1, THUMBNAIL_LONG_EDGE / Math.max(width, height));

  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/**
 * @description 원본과 썸네일이 서버의 크기 상한 안에 드는지
 * @internal
 */
export function fitsUploadLimit(photo: Blob, thumbnail: Blob) {
  return photo.size <= MAX_PHOTO_BYTES && thumbnail.size <= MAX_THUMBNAIL_BYTES;
}

/**
 * @description 찍은 사진으로 JPEG 썸네일을 만듭니다.
 * @throws 사진을 읽거나 그리지 못하면 브라우저 에러를 그대로 던집니다.
 * @internal
 */
export async function makeThumbnail(photo: Blob): Promise<Blob> {
  const bitmap = await createImageBitmap(photo);
  const { width, height } = thumbnailSize(bitmap.width, bitmap.height);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  try {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('canvas 2d context unavailable');

    context.drawImage(bitmap, 0, 0, width, height);
  } finally {
    bitmap.close();
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('thumbnail encode failed'))),
      'image/jpeg',
      THUMBNAIL_QUALITY,
    );
  });
}
