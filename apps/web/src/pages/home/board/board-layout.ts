/** 칸 하나의 폭입니다. */
export const CARD_WIDTH = 150;
/** 칸 하나의 높이입니다. 사진은 3:4입니다. */
export const CARD_HEIGHT = 200;

/** 열 간격. 칸 폭에 간격 8을 더했습니다. */
export const COLUMN_STEP = 158;
/** 행 간격. 칸 높이에 간격 8을 더했습니다. */
export const ROW_STEP = 208;
/** 홀수 열이 내려가는 길이. 반 칸입니다. */
export const HALF_ROW = ROW_STEP / 2;
/** 칸 사이 간격입니다. */
export const CARD_GAP = COLUMN_STEP - CARD_WIDTH;

/** 가운데 내 칸을 둘러싼 고리 수. 1 + 6 + 12 + 18 + 24 = 61칸입니다. */
export const RING_COUNT = 4;

/** 프레임 보드의 열 수. 내 칸이 가운데 열에 있습니다. */
export const COLUMN_COUNT = RING_COUNT * 2 + 1;
/** 프레임 보드의 폭입니다. */
export const BOARD_WIDTH = COLUMN_COUNT * COLUMN_STEP - CARD_GAP;
/** 프레임 보드의 높이입니다. */
export const BOARD_HEIGHT = RING_COUNT * 2 * ROW_STEP + CARD_HEIGHT;

/** 프레임 보드 위의 칸 자리. `x`, `y`는 칸 왼쪽 위의 프레임 보드 기준 좌표입니다. */
export interface BoardSlot {
  index: number;
  ring: number;
  x: number;
  y: number;
}

/** 내 칸 왼쪽 위의 프레임 보드 기준 x 좌표입니다. */
export const CENTER_X = RING_COUNT * COLUMN_STEP;
/** 내 칸 왼쪽 위의 프레임 보드 기준 y 좌표입니다. */
export const CENTER_Y = RING_COUNT * ROW_STEP;

const AXIAL_DIRECTIONS = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
] as const;

function toPixel(q: number, r: number) {
  const row = r + (q - (q & 1)) / 2;

  return { x: CENTER_X + q * COLUMN_STEP, y: CENTER_Y + row * ROW_STEP + (q & 1 ? HALF_ROW : 0) };
}

/** 고리를 걷기 시작하는 방향. 이 방향으로 반지름만큼 간 칸에서 출발해야 방향 여섯을 차례로 따라 고리 한 바퀴가 닫힙니다. */
const RING_START_DIRECTION = 4;

function ringCells(radius: number) {
  const cells: { x: number; y: number }[] = [];
  let q = AXIAL_DIRECTIONS[RING_START_DIRECTION][0] * radius;
  let r = AXIAL_DIRECTIONS[RING_START_DIRECTION][1] * radius;

  for (const [dq, dr] of AXIAL_DIRECTIONS) {
    for (let step = 0; step < radius; step += 1) {
      cells.push(toPixel(q, r));
      q += dq;
      r += dr;
    }
  }

  return cells;
}

/** 화면 좌표(y가 아래로 커짐)에서 시계 방향으로 도는지 봅니다. */
function isClockwise(cells: { x: number; y: number }[]) {
  let signedArea = 0;
  for (let index = 0; index < cells.length; index += 1) {
    const current = cells[index];
    const next = cells[(index + 1) % cells.length];
    signedArea += current.x * next.y - next.x * current.y;
  }

  return signedArea > 0;
}

function distance(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * @description 내 칸을 0번으로, 가까운 고리부터 나선으로 매긴 61칸의 자리를 돌려줍니다.
 *
 * @remarks
 * 고리마다 옆 칸을 따라 시계 방향으로 돌고, 앞 고리의 마지막 칸과 가장 가까운 칸에서 시작합니다. 그래서 새 사진이 들어와 칸이 한 칸씩 밀릴 때 늘 옆 칸으로 움직입니다.
 * @internal
 */
export function buildBoardSlots(): BoardSlot[] {
  const slots: BoardSlot[] = [{ index: 0, ring: 0, x: CENTER_X, y: CENTER_Y }];

  for (let ring = 1; ring <= RING_COUNT; ring += 1) {
    const walked = ringCells(ring);
    const cells = isClockwise(walked) ? walked : walked.reverse();
    const last = slots[slots.length - 1];
    const start = cells.reduce(
      (best, cell, index) => (distance(cell, last) < distance(cells[best], last) ? index : best),
      0,
    );

    for (let offset = 0; offset < cells.length; offset += 1) {
      const { x, y } = cells[(start + offset) % cells.length];
      slots.push({ index: slots.length, ring, x, y });
    }
  }

  return slots;
}

/** 61칸의 자리. 한 번만 계산합니다. */
export const BOARD_SLOTS = buildBoardSlots();

/** 친구 초대 칸이 가는 내 칸 바로 위 자리입니다. */
export const INVITE_SLOT = BOARD_SLOTS.find(
  ({ x, y }) => x === CENTER_X && y === CENTER_Y - ROW_STEP,
) as BoardSlot;

/** 디자이너 모션 프로토타입이 친구 사진이 이보다 적을 때 초대 칸을 보여 줍니다. */
const INVITE_UNTIL_PHOTOS = 5;

/**
 * @description 친구 사진 수에 따라 친구 사진이 들어갈 자리를 순서대로 돌려줍니다.
 *
 * @remarks
 * 친구 사진이 5장보다 적으면 내 칸 바로 위를 친구 초대 칸으로 비워 두고 건너뜁니다. 친구 사진은 최대 60장까지만 자리를 받습니다.
 * @returns 친구 사진 자리 목록과 초대 칸을 보여 줄지 여부
 * @internal
 */
export function placeFriendPhotos(photoCount: number) {
  const hasInvite = photoCount < INVITE_UNTIL_PHOTOS;
  const friendSlots = BOARD_SLOTS.slice(1).filter((slot) => !hasInvite || slot !== INVITE_SLOT);

  return { friendSlots: friendSlots.slice(0, photoCount), hasInvite };
}
