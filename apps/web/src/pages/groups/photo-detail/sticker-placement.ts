/**
 * 이모티콘 자리를 정하는 계산입니다. 시안의 사진 카드(370 × 493) 기준 px로 계산하고, 저장할 때는 0~1 비율로 바꿉니다.
 */

export interface PhotoPoint {
  x: number;
  y: number;
}

/** 시안의 사진 카드 크기 */
export const PHOTO_SIZE = { width: 370, height: 493 } as const;

/** 이모티콘 가운데가 사진 가장자리에서 이만큼 안쪽에 있어야 합니다. */
const EDGE_INSET = 20;

/** 이모티콘 줄을 탭하면 붙는 자리 (ROM-04b) */
export const TAP_POINT: PhotoPoint = { x: 185, y: 240 };

/** 다른 이모티콘 가운데가 이 거리 안에 있으면 찬 자리입니다. */
const OCCUPIED_DISTANCE = 26;

/** 빈 곳을 찾을 때 놓은 자리에서 차례로 넓혀 보는 반지름 (ROM-04p) */
const SEARCH_RADII = [26, 36, 48, 62, 80];

/** 고리마다 맨 위부터 시계 방향으로 45°씩 8방향을 봅니다. */
const SEARCH_DIRECTIONS = 8;

/** 사진 밖으로 나간 자리를 가장자리 안쪽 범위로 당깁니다. */
export function clampToPhoto({ x, y }: PhotoPoint): PhotoPoint {
  return {
    x: Math.min(Math.max(x, EDGE_INSET), PHOTO_SIZE.width - EDGE_INSET),
    y: Math.min(Math.max(y, EDGE_INSET), PHOTO_SIZE.height - EDGE_INSET),
  };
}

/** 이모티콘을 붙이지 않는 사각형(시안 px). 사진 위 한마디 칩의 자리입니다. */
export interface PhotoRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** 이모티콘 글자(34px)가 막힌 자리에 걸치지 않도록 둘레를 이만큼 넓혀 막습니다. */
const BLOCKED_MARGIN = 17;

function isBlocked({ x, y }: PhotoPoint, blocked: PhotoRect | null) {
  if (!blocked) return false;
  return (
    x > blocked.left - BLOCKED_MARGIN &&
    x < blocked.right + BLOCKED_MARGIN &&
    y > blocked.top - BLOCKED_MARGIN &&
    y < blocked.bottom + BLOCKED_MARGIN
  );
}

/**
 * @description 막힌 자리 안이면 위, 왼쪽, 오른쪽 중 가장 가까운 바깥으로 밀어냅니다. 밀어낸 곳이 사진 밖이라 다시 막히는 쪽은 고르지 않습니다.
 * @returns 막힌 자리 밖이면 그대로 돌려줍니다.
 */
export function moveOutOf(point: PhotoPoint, blocked: PhotoRect | null): PhotoPoint {
  if (!blocked || !isBlocked(point, blocked)) return point;
  const exits = [
    { x: point.x, y: blocked.top - BLOCKED_MARGIN },
    { x: blocked.left - BLOCKED_MARGIN, y: point.y },
    { x: blocked.right + BLOCKED_MARGIN, y: point.y },
  ]
    .map(clampToPhoto)
    .filter((exit) => !isBlocked(exit, blocked));
  if (exits.length === 0) return point;
  const distance = (exit: PhotoPoint) => Math.hypot(exit.x - point.x, exit.y - point.y);
  return exits.reduce((nearest, exit) => (distance(exit) < distance(nearest) ? exit : nearest));
}

function isOccupied(point: PhotoPoint, others: readonly PhotoPoint[]) {
  return others.some(
    (other) => Math.hypot(other.x - point.x, other.y - point.y) < OCCUPIED_DISTANCE,
  );
}

/**
 * @description 새 이모티콘을 붙일 자리를 찾습니다.
 *
 * @remarks
 * 놓은 자리가 비었으면 그대로 붙습니다. 찼으면 반지름 26, 36, 48, 62, 80px 고리를 차례로 돌며 맨 위부터 시계 방향 8방향 중 처음 빈 곳에 붙습니다.
 * 모든 자리가 찼으면 놓은 자리에 겹쳐 붙습니다. 이미 붙은 것을 옮길 때는 쓰지 않습니다.
 * 막힌 자리(한마디 칩)에 놓았으면 가장 가까운 바깥으로 밀어낸 자리를 놓은 자리로 보고, 빈 곳을 찾을 때도 막힌 자리는 건너뜁니다.
 * @param others 이미 붙은 이모티콘의 가운데 (px)
 * @param blocked 붙이지 않는 자리. 없으면 `null`
 */
export function findFreeSpot(
  dropped: PhotoPoint,
  others: readonly PhotoPoint[],
  blocked: PhotoRect | null = null,
): PhotoPoint {
  const origin = moveOutOf(clampToPhoto(dropped), blocked);
  if (!isOccupied(origin, others)) return origin;

  for (const radius of SEARCH_RADII) {
    for (let step = 0; step < SEARCH_DIRECTIONS; step += 1) {
      const angle = (step * 2 * Math.PI) / SEARCH_DIRECTIONS;
      const candidate = clampToPhoto({
        x: origin.x + radius * Math.sin(angle),
        y: origin.y - radius * Math.cos(angle),
      });
      if (!isOccupied(candidate, others) && !isBlocked(candidate, blocked)) return candidate;
    }
  }
  return origin;
}

/** 0~1 비율을 시안 사진 px로 바꿉니다. */
export function ratioToPoint({ x, y }: PhotoPoint): PhotoPoint {
  return { x: x * PHOTO_SIZE.width, y: y * PHOTO_SIZE.height };
}

/** 시안 사진 px를 0~1 비율로 바꿉니다. 서버에 보내는 좌표입니다. */
export function pointToRatio({ x, y }: PhotoPoint): PhotoPoint {
  return { x: x / PHOTO_SIZE.width, y: y / PHOTO_SIZE.height };
}

interface CardRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * @description 화면 좌표를 시안 사진 px로 바꿉니다. 사진 카드 밖이면 0보다 작거나 사진 크기보다 큰 값이 됩니다.
 * @param card 화면에 그려진 사진 카드의 자리 (`getBoundingClientRect`)
 */
export function clientToPhoto(client: PhotoPoint, card: CardRect): PhotoPoint {
  return {
    x: ((client.x - card.left) / card.width) * PHOTO_SIZE.width,
    y: ((client.y - card.top) / card.height) * PHOTO_SIZE.height,
  };
}

/**
 * @description 손가락을 뗀 화면 좌표를 시안 사진 px로 바꿉니다. 사진 카드 밖이면 `null`입니다.
 * @param card 화면에 그려진 사진 카드의 자리 (`getBoundingClientRect`)
 */
export function clientToPhotoPoint(client: PhotoPoint, card: CardRect): PhotoPoint | null {
  const point = clientToPhoto(client, card);
  const isInside =
    point.x >= 0 && point.y >= 0 && point.x <= PHOTO_SIZE.width && point.y <= PHOTO_SIZE.height;
  return isInside ? point : null;
}
