import {
  type BoardRange,
  CARD_HEIGHT,
  CARD_WIDTH,
  CENTER_X,
  CENTER_Y,
  COLUMN_STEP,
  ROW_STEP,
} from './board-layout';

/** 고리가 많아도 이보다 작게 줄이지 않는 배율. 폰 폭에 칸이 여섯 열쯤 보입니다. */
export const MIN_ZOOM = 0.4;
/** 가장 크게 키운 배율입니다. */
export const MAX_ZOOM = 2;
/** 이 배율보다 작으면 칸이 작아 이름 칩을 숨깁니다. 12px 글자가 7px 아래로 내려가는 지점입니다. */
export const ZOOMED_OUT_BELOW = 0.6;

/** 처음 열면 내 칸의 가운데가 화면 가운데보다 이만큼 아래에 옵니다. 위에 단어 카드가 있어서입니다. */
const MY_CARD_BELOW_CENTER_PX = 30;
/** 한계 밖으로 끌 때 손가락을 따라오는 비율과, 아무리 끌어도 넘지 않는 거리입니다. */
const RUBBER_BAND_RATIO = 0.35;
const RUBBER_BAND_MAX_PX = 24;
/** 양옆 여백을 더한 폭입니다. */
const SIDE_SPACE_PX = 32;
/** 위의 단어 카드와 아래 탭 바가 덮는 높이입니다. */
const COVERED_HEIGHT_PX = 412;
/** 1배에서 맨 끝 칸이 화면 가장자리에 더 가까이 올 수 있게 한계를 넓혀 주는 거리입니다. */
const EDGE_ALLOWANCE = { x: 32, y: 36 } as const;
/** 시안 표의 이동 한계가 이 단위로 반올림한 값입니다. 반올림하지 않으면 표와 1~4px씩 어긋납니다. */
const BOUND_STEP_PX = 8;
/** 가장 작은 배율과 1배가 거의 같을 때 0으로 나누지 않게 하는 값입니다. */
const MIN_ZOOM_SPAN = 0.01;
/** 가장 작은 배율에 있는지 볼 때 허용하는 오차입니다. */
const ZOOM_TOLERANCE = 0.001;
/** 관성이 줄어드는 시간 상수. iOS 스크롤과 비슷한 느낌입니다. */
const GLIDE_TIME_CONSTANT_MS = 325;
/** 한계 밖으로 미끄러질 때의 시간 상수. 짧아서 금방 멈춥니다. */
const OUT_OF_BOUNDS_TIME_CONSTANT_MS = 60;
/** 이보다 느리면(px/ms) 관성을 멈춥니다. */
const STOP_SPEED = 0.02;
/** 손을 뗄 때 이보다 느리면(px/ms) 미끄러지지 않습니다. */
const MIN_FLING_SPEED = 0.05;
/** 손을 떼기 직전 이만큼의 움직임으로 속도를 잽니다. */
export const VELOCITY_WINDOW_MS = 100;
/** 손을 멈췄다 떼면 미끄러지지 않게, 마지막 움직임이 이보다 오래되면 속도를 0으로 봅니다. */
const STALE_RELEASE_MS = 80;
/** 속도를 잴 때 쓰는 가장 짧은 시간. 한 프레임보다 짧으면 속도가 튑니다. */
const MIN_VELOCITY_SPAN_MS = 16;
/** 두 번 탭할 때 이보다 크면 줄이고, 아니면 1배로 돌아옵니다. */
const DOUBLE_TAP_SHRINK_ABOVE = 0.75;
/** 두 번 탭으로 줄일 때의 배율. 가장 작은 배율이 이보다 크면 거기까지만 줄입니다. */
const DOUBLE_TAP_SHRUNK_ZOOM = 0.5;

/** 프레임 보드의 이동과 배율. `x`, `y`는 화면 왼쪽 위에서 프레임 보드 왼쪽 위까지의 거리입니다. */
export interface BoardView {
  x: number;
  y: number;
  zoom: number;
}

/** 화면 위의 점이나 크기입니다. */
export interface Point {
  x: number;
  y: number;
}

/** 프레임 보드가 움직일 수 있는 범위. 벌집이 육각형이라 좌우로 갈수록 상하로 갈 수 있는 거리가 줄어듭니다. */
export interface BoardBounds {
  /** 내 칸이 처음 자리에 오는 이동 */
  center: Point;
  /** 가운데에서 좌우, 상하로 갈 수 있는 거리 */
  reach: Point;
  /** 가운데에서 좌우로 이만큼 간 뒤부터 상하 거리가 줄어듭니다. */
  cornerStart: number;
}

/** 손가락이 지나간 자리와 시각입니다. */
export interface MoveSample extends Point {
  time: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** 내 칸이 처음 자리(화면 가운데에서 조금 아래)에 오는 이동입니다. */
function centerAt(screen: Point, zoom: number): Point {
  return {
    x: screen.x / 2 - (CENTER_X + CARD_WIDTH / 2) * zoom,
    y: screen.y / 2 - (CENTER_Y + CARD_HEIGHT / 2) * zoom + MY_CARD_BELOW_CENTER_PX,
  };
}

/**
 * @description 처음 열 때의 이동과 배율. 1배이고 내 칸이 화면 가운데에서 조금 아래에 옵니다.
 *
 * @param screen 프레임 보드를 보여 주는 화면의 폭과 높이
 * @internal
 */
export function homeView(screen: Point): BoardView {
  return { ...centerAt(screen, 1), zoom: 1 };
}

/** 그리는 고리가 단어 카드와 탭 바 사이에 다 들어오는 배율입니다. */
function fitZoom(screen: Point, radius: number) {
  return Math.min(
    (screen.x - SIDE_SPACE_PX) / (2 * radius * COLUMN_STEP + CARD_WIDTH),
    (screen.y - COVERED_HEIGHT_PX) / (2 * radius * ROW_STEP + CARD_HEIGHT),
  );
}

/** 이 범위에서 가장 작게 줄일 수 있는 배율. 그리는 고리가 한눈에 다 들어오면 더 줄이지 않습니다. */
export function minZoomOf(screen: Point, { radius }: BoardRange) {
  return clamp(fitZoom(screen, radius), MIN_ZOOM, 1);
}

const roundToStep = (value: number) =>
  Math.max(0, Math.round(value / BOUND_STEP_PX) * BOUND_STEP_PX);

/**
 * @description 배율과 그리는 고리 수에 맞는 이동 범위를 돌려줍니다.
 *
 * @remarks
 * 고리가 하나 늘 때마다 좌우와 상하로 한 칸씩 더 갈 수 있고, 가장 작은 배율에서는 거의 움직이지 않습니다. 초대 칸만 있으면 좌우로 움직이지 않습니다.
 * @internal
 */
export function getBounds(screen: Point, zoom: number, range: BoardRange): BoardBounds {
  const fit = Math.min(1, fitZoom(screen, range.radius));
  const progress = clamp((zoom - fit) / Math.max(MIN_ZOOM_SPAN, 1 - fit), 0, 1);
  const inset = {
    x: (screen.x - SIDE_SPACE_PX - CARD_WIDTH * zoom) / 2 - EDGE_ALLOWANCE.x * progress * zoom,
    y: (screen.y - COVERED_HEIGHT_PX - CARD_HEIGHT * zoom) / 2 - EDGE_ALLOWANCE.y * progress * zoom,
  };
  const farthestX = range.radius * COLUMN_STEP * zoom;
  const farthestY = range.radius * ROW_STEP * zoom;
  const reach = {
    x: range.isInviteOnly ? 0 : roundToStep(farthestX - Math.max(0, inset.x)),
    y: roundToStep(farthestY - Math.max(0, inset.y)),
  };

  return {
    center: centerAt(screen, zoom),
    reach,
    cornerStart: Math.max(0, farthestX - reach.x),
  };
}

/** 좌우로 `x`만큼 간 자리에서 상하로 갈 수 있는 거리입니다. 육각형 모서리를 따라 줄어듭니다. */
function verticalReach({ center, reach, cornerStart }: BoardBounds, x: number) {
  const beyondCorner = Math.max(0, Math.abs(x - center.x) - cornerStart);

  return Math.max(0, reach.y - (beyondCorner * ROW_STEP) / (2 * COLUMN_STEP));
}

/** 이동을 범위 안으로 자릅니다. */
export function clampToBounds(view: BoardView, bounds: BoardBounds): BoardView {
  const { center, reach } = bounds;
  const x = clamp(view.x, center.x - reach.x, center.x + reach.x);
  const reachY = verticalReach(bounds, x);

  return { ...view, x, y: clamp(view.y, center.y - reachY, center.y + reachY) };
}

const stretch = (excess: number) =>
  RUBBER_BAND_MAX_PX * Math.tanh((excess * RUBBER_BAND_RATIO) / RUBBER_BAND_MAX_PX);

/** 끄는 동안 범위 밖으로 나간 만큼을 줄여, 끝에서 고무줄처럼 조금만 따라가게 합니다. */
export function rubberBand(view: BoardView, bounds: BoardBounds): BoardView {
  const inside = clampToBounds(view, bounds);

  return {
    ...view,
    x: inside.x + stretch(view.x - inside.x),
    y: inside.y + stretch(view.y - inside.y),
  };
}

/** 화면의 한 점을 기준으로 배율을 바꿉니다. 그 점 아래의 칸은 제자리에 남습니다. 배율은 `minZoom`과 가장 큰 배율 사이로 자릅니다. */
export function zoomAt(
  view: BoardView,
  nextZoom: number,
  anchor: Point,
  minZoom: number,
): BoardView {
  const zoom = clamp(nextZoom, minZoom, MAX_ZOOM);
  const boardX = (anchor.x - view.x) / view.zoom;
  const boardY = (anchor.y - view.y) / view.zoom;

  return { x: anchor.x - boardX * zoom, y: anchor.y - boardY * zoom, zoom };
}

/** 카드 하나를 크게 볼 때의 가장 큰 배율. 화면이 길어도 카드가 폭을 넘지 않게 합니다. */
const FOCUS_MAX_ZOOM = 1.95;

/**
 * @description 카드 하나가 화면 가운데에서 위아래 `frame`을 채우는 이동과 배율. 이동 한계는 따지지 않습니다.
 *
 * @param cardCenter 프레임 보드 위 카드 가운데(시안 px)
 * @param frame 카드가 채울 위아래 끝(화면 위에서 잰 시안 px)
 * @internal
 */
export function focusView(
  screen: Point,
  cardCenter: Point,
  frame: { top: number; bottom: number },
): BoardView {
  const zoom = Math.min(FOCUS_MAX_ZOOM, (frame.bottom - frame.top) / CARD_HEIGHT);

  return {
    x: screen.x / 2 - cardCenter.x * zoom,
    y: (frame.top + frame.bottom) / 2 - cardCenter.y * zoom,
    zoom,
  };
}

/**
 * @description 새 고리가 열렸을 때의 이동과 배율. 넓어진 벌집이 한눈에 들어오게 줄이고 새 사진 쪽 끝으로 붙입니다.
 * @internal
 */
export function openedRingView(screen: Point, range: BoardRange): BoardView {
  const zoom = minZoomOf(screen, range);
  const { center, reach } = getBounds(screen, zoom, range);

  return {
    x: range.lastSide === 'left' ? center.x + reach.x : center.x - reach.x,
    y: center.y,
    zoom,
  };
}

/**
 * @description 손을 뗄 때의 속도(px/ms)를 잽니다.
 *
 * @param samples 오래된 것부터 쌓은 최근 움직임. 첫 칸과 마지막 칸의 차이로 잽니다.
 * @param releasedAt 손을 뗀 시각
 * @returns 미끄러질 만큼 빠르지 않으면 `null`
 * @internal
 */
export function releaseVelocity(samples: MoveSample[], releasedAt: number): Point | null {
  const first = samples[0];
  const last = samples[samples.length - 1];
  if (!first || !last || releasedAt - last.time > STALE_RELEASE_MS) return null;

  const span = Math.max(MIN_VELOCITY_SPAN_MS, last.time - first.time);
  const velocity = { x: (last.x - first.x) / span, y: (last.y - first.y) / span };

  return Math.hypot(velocity.x, velocity.y) < MIN_FLING_SPEED ? null : velocity;
}

/** 관성으로 한 프레임 미끄러진 뒤의 이동과 속도입니다. */
export interface GlideStep {
  view: BoardView;
  velocity: Point;
  isStopped: boolean;
}

function decay(speed: number, isOutside: boolean, elapsed: number) {
  const outsideDecay = isOutside ? Math.exp(-elapsed / OUT_OF_BOUNDS_TIME_CONSTANT_MS) : 1;

  return speed * Math.exp(-elapsed / GLIDE_TIME_CONSTANT_MS) * outsideDecay;
}

/**
 * @description 관성으로 한 프레임만큼 미끄러뜨립니다. 범위 밖에서는 훨씬 빨리 느려집니다.
 *
 * @param elapsed 앞 프레임에서 지난 시간(ms)
 * @returns 다음 이동과 속도, 멈출 만큼 느려졌는지
 * @internal
 */
export function glideStep(
  view: BoardView,
  velocity: Point,
  bounds: BoardBounds,
  elapsed: number,
): GlideStep {
  const next = { ...view, x: view.x + velocity.x * elapsed, y: view.y + velocity.y * elapsed };
  const inside = clampToBounds(next, bounds);
  const nextVelocity = {
    x: decay(velocity.x, next.x !== inside.x, elapsed),
    y: decay(velocity.y, next.y !== inside.y, elapsed),
  };

  return {
    view: next,
    velocity: nextVelocity,
    isStopped: Math.hypot(nextVelocity.x, nextVelocity.y) <= STOP_SPEED,
  };
}

/** 두 번 탭했을 때 갈 배율. 더 줄일 수 있으면 한눈에 보기로 줄이고, 이미 작으면 1배로 돌아옵니다. */
export function nextDoubleTapZoom(zoom: number, minZoom: number) {
  const canShrink = zoom > Math.max(DOUBLE_TAP_SHRINK_ABOVE, minZoom + ZOOM_TOLERANCE);

  return canShrink ? Math.max(DOUBLE_TAP_SHRUNK_ZOOM, minZoom) : 1;
}
