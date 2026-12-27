import type { SquareCrop } from './crop-profile-photo';

/** 원 지름의 하한. 사진 짧은 변에 대한 비율이며, 이보다 작게 잘라 320px로 키우면 흐려집니다. */
const MIN_SIZE_RATIO = 0.25;

/** 원 안의 정사각형이 사진 밖으로 나가지 않게 자리를 맞춥니다. */
function clampPosition(crop: SquareCrop, width: number, height: number): SquareCrop {
  return {
    size: crop.size,
    x: Math.min(Math.max(crop.x, 0), width - crop.size),
    y: Math.min(Math.max(crop.y, 0), height - crop.size),
  };
}

/**
 * @description 원을 원본 사진 픽셀로 `dx`, `dy`만큼 옮깁니다. 사진 끝에 닿으면 멈춥니다.
 * @internal
 */
export function moveCrop(
  crop: SquareCrop,
  dx: number,
  dy: number,
  width: number,
  height: number,
): SquareCrop {
  return clampPosition({ ...crop, x: crop.x + dx, y: crop.y + dy }, width, height);
}

/**
 * @description 원을 가운데를 지킨 채 `factor`배로 키우거나 줄입니다.
 *
 * @remarks 지름은 사진 짧은 변의 1/4부터 짧은 변 전체까지입니다. 커져서 사진 밖으로 나가면 안쪽으로 밀어 넣습니다.
 * @internal
 */
export function scaleCrop(
  crop: SquareCrop,
  factor: number,
  width: number,
  height: number,
): SquareCrop {
  const shortSide = Math.min(width, height);
  const size = Math.min(Math.max(crop.size * factor, shortSide * MIN_SIZE_RATIO), shortSide);
  const centerX = crop.x + crop.size / 2;
  const centerY = crop.y + crop.size / 2;

  return clampPosition({ x: centerX - size / 2, y: centerY - size / 2, size }, width, height);
}
