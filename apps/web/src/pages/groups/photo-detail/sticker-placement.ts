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

/**
 * 이모티콘 가운데끼리 이만큼은 떨어져야 합니다. 이모티콘 글자는 34px, 누르는 칸은 52px라서,
 * 이보다 가까우면 나중에 붙은 이모티콘의 칸이 옆 글자를 덮어 누가 붙였는지 눌러 볼 수 없습니다.
 */
const MIN_DISTANCE = 44;

/** 빈 곳을 찾을 때 놓은 자리에서 가로세로로 이 간격마다 봅니다. 넓히면 좁은 빈 곳을 놓칩니다. */
const SEARCH_STEP = 4;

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
  return others.some((other) => Math.hypot(other.x - point.x, other.y - point.y) < MIN_DISTANCE);
}

/**
 * @description 다른 이모티콘과 겹치지 않게 붙일 자리를 찾습니다. 새로 붙일 때와 옮길 때 모두 씁니다.
 *
 * @remarks
 * 놓은 자리가 비었으면 그대로 붙고, 찼으면 사진 전체에서 놓은 자리와 가장 가까운 빈 곳에 붙습니다. 거리가 같으면 위쪽이 먼저입니다.
 * 막힌 자리(한마디 칩)에 놓았으면 가장 가까운 바깥으로 밀어낸 자리를 놓은 자리로 보고, 빈 곳을 찾을 때도 막힌 자리는 건너뜁니다.
 * @param others 이미 붙은 이모티콘의 가운데 (px). 옮길 때는 옮기는 이모티콘을 빼고 넘깁니다.
 * @param blocked 붙이지 않는 자리. 없으면 `null`
 * @returns 사진에 빈 곳이 하나도 없으면 `null`
 */
export function findFreeSpot(
  dropped: PhotoPoint,
  others: readonly PhotoPoint[],
  blocked: PhotoRect | null = null,
): PhotoPoint | null {
  const origin = moveOutOf(clampToPhoto(dropped), blocked);
  if (!isOccupied(origin, others)) return origin;

  let nearest: PhotoPoint | null = null;
  let nearestDistance = Infinity;
  const firstX = EDGE_INSET + ((origin.x - EDGE_INSET) % SEARCH_STEP);
  const firstY = EDGE_INSET + ((origin.y - EDGE_INSET) % SEARCH_STEP);
  for (let y = firstY; y <= PHOTO_SIZE.height - EDGE_INSET; y += SEARCH_STEP) {
    for (let x = firstX; x <= PHOTO_SIZE.width - EDGE_INSET; x += SEARCH_STEP) {
      const distance = Math.hypot(x - origin.x, y - origin.y);
      if (distance >= nearestDistance) continue;
      const candidate = { x, y };
      if (isOccupied(candidate, others) || isBlocked(candidate, blocked)) continue;
      nearest = candidate;
      nearestDistance = distance;
    }
  }
  return nearest;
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

/** 이모티콘을 누르는 칸(52px, `Sticker`의 `size-13`)의 절반. 카드 크기와 상관없이 화면 px 그대로입니다. */
const TOUCH_HALF = 26;

/**
 * @description 손가락 밑의 이모티콘과 그 가운데의 화면 좌표를 돌려줍니다. 누르는 칸이 겹치면 가운데가 더 가까운 쪽이고, 없으면 `null`입니다.
 * @param card 화면에 그려진 사진 카드의 자리 (`getBoundingClientRect`)
 */
export function findStickerAt<T extends PhotoPoint>(
  client: PhotoPoint,
  stickers: readonly T[],
  card: CardRect,
): { sticker: T; center: PhotoPoint } | null {
  let found: { sticker: T; center: PhotoPoint } | null = null;
  let foundDistance = Infinity;
  for (const sticker of stickers) {
    const center = {
      x: card.left + sticker.x * card.width,
      y: card.top + sticker.y * card.height,
    };
    const dx = Math.abs(client.x - center.x);
    const dy = Math.abs(client.y - center.y);
    const distance = Math.hypot(dx, dy);
    if (dx > TOUCH_HALF || dy > TOUCH_HALF || distance >= foundDistance) continue;
    found = { sticker, center };
    foundDistance = distance;
  }
  return found;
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
