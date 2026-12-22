/** 올릴 사진의 긴 변 상한(px). 상한이 없으면 기기 원본 크기가 그대로 올라갑니다. */
export const PHOTO_MAX_LONG_EDGE = 1600;

/** 사진의 JPEG 화질(0~1). 긴 변 1600px 사진이 보통 1MB 안쪽으로 나와, 서버가 받는 2 MiB를 넘지 않습니다. */
export const PHOTO_JPEG_QUALITY = 0.9;
