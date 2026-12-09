/** 뷰파인더와 같은 세로 3:4(가로 3, 세로 4)입니다. 11/25 회의에서 모든 사진 영역을 3:4로 정했습니다. */
const PHOTO_ASPECT = 3 / 4;
/** 올릴 사진의 긴 변 상한입니다. 상한이 없으면 기기 원본 크기가 그대로 올라갑니다. */
const MAX_LONG_EDGE = 1600;
/** 화질과 용량 사이에서 고른 값입니다. 긴 변 1600px 사진이 보통 1MB 안쪽으로 나옵니다. */
const JPEG_QUALITY = 0.9;

/** 영상에서 잘라 낼 영역과, 줄여서 만들 사진의 크기입니다. */
export interface PhotoCrop {
  x: number;
  y: number;
  width: number;
  height: number;
  outputWidth: number;
  outputHeight: number;
}

/**
 * @description 영상 크기에서 뷰파인더처럼 가운데 3:4 영역과 만들 사진의 크기를 계산합니다.
 *
 * @remarks
 * 화면의 `object-cover`가 보여 주는 영역과 같습니다. 긴 변이 1600px을 넘으면 비율을 지켜 줄입니다.
 * @internal
 */
export function centerCrop(videoWidth: number, videoHeight: number): PhotoCrop {
  const width = Math.min(videoWidth, videoHeight * PHOTO_ASPECT);
  const height = width / PHOTO_ASPECT;
  const scale = Math.min(1, MAX_LONG_EDGE / height);

  return {
    x: (videoWidth - width) / 2,
    y: (videoHeight - height) / 2,
    width,
    height,
    outputWidth: Math.round(width * scale),
    outputHeight: Math.round(height * scale),
  };
}

/**
 * @description 영상의 지금 장면을 가운데 3:4로 잘라 JPEG로 만듭니다.
 *
 * @param video 재생 중인 카메라 영상
 * @param isMirrored 전면 카메라처럼 화면에서 좌우를 뒤집어 보여 줬으면 `true`. 사진도 화면과 같게 뒤집습니다.
 * @throws 캔버스를 쓸 수 없거나 JPEG를 만들지 못하면 `Error`
 * @internal
 */
export function capturePhoto(video: HTMLVideoElement, isMirrored: boolean): Promise<Blob> {
  const crop = centerCrop(video.videoWidth, video.videoHeight);

  const canvas = document.createElement('canvas');
  canvas.width = crop.outputWidth;
  canvas.height = crop.outputHeight;

  const context = canvas.getContext('2d');
  if (!context) return Promise.reject(new Error('캔버스를 쓸 수 없음'));

  if (isMirrored) {
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
  }
  context.drawImage(
    video,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    canvas.width,
    canvas.height,
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('JPEG를 만들지 못함'))),
      'image/jpeg',
      JPEG_QUALITY,
    );
  });
}
