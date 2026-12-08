import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  CARD_HEIGHT,
  CARD_WIDTH,
  CENTER_X,
  CENTER_Y,
} from './board-layout';

/** 가장 작게 줄인 배율. 폰 폭에 칸이 여섯 열쯤 보입니다. */
export const MIN_ZOOM = 0.4;
/** 가장 크게 키운 배율입니다. */
export const MAX_ZOOM = 2;
/** 이 배율보다 작으면 칸이 작아 이름 칩을 숨깁니다. 12px 글자가 7px 아래로 내려가는 지점입니다. */
export const ZOOMED_OUT_BELOW = 0.6;

/** 처음 열면 내 칸의 가운데가 화면 가운데보다 이만큼 아래에 옵니다. 위에 단어 카드가 있어서입니다. */
const MY_CARD_BELOW_CENTER_PX = 30;
/** 한계 밖으로 끌 때 손가락을 따라오는 비율입니다. */
const RUBBER_BAND_RATIO = 0.35;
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
/** 두 번 탭으로 줄일 때의 배율. 한눈에 보기 단계에 들어갑니다. */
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

/** 프레임 보드가 움직일 수 있는 범위. 화면 가운데가 프레임 보드 안에 머뭅니다. */
export interface BoardBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

/** 손가락이 지나간 자리와 시각입니다. */
export interface MoveSample extends Point {
  time: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * @description 처음 열 때의 이동과 배율. 1배이고 내 칸이 화면 가운데에서 조금 아래에 옵니다.
 *
 * @param screen 프레임 보드를 보여 주는 화면의 폭과 높이
 * @internal
 */
export function homeView(screen: Point): BoardView {
  return {
    x: screen.x / 2 - (CENTER_X + CARD_WIDTH / 2),
    y: screen.y / 2 - (CENTER_Y + CARD_HEIGHT / 2) + MY_CARD_BELOW_CENTER_PX,
    zoom: 1,
  };
}

/** 배율에 맞는 이동 범위를 돌려줍니다. 화면 가운데가 프레임 보드 밖으로 나가지 않습니다. */
export function getBounds(screen: Point, zoom: number): BoardBounds {
  return {
    minX: screen.x / 2 - BOARD_WIDTH * zoom,
    maxX: screen.x / 2,
    minY: screen.y / 2 - BOARD_HEIGHT * zoom,
    maxY: screen.y / 2,
  };
}

/** 범위 밖의 값은 넘은 만큼의 일부만 따라가게 줄입니다. */
export function rubberBand(value: number, min: number, max: number) {
  if (value < min) return min - (min - value) * RUBBER_BAND_RATIO;
  if (value > max) return max + (value - max) * RUBBER_BAND_RATIO;

  return value;
}

/** 이동을 범위 안으로 자릅니다. */
export function clampToBounds(view: BoardView, bounds: BoardBounds): BoardView {
  return {
    ...view,
    x: clamp(view.x, bounds.minX, bounds.maxX),
    y: clamp(view.y, bounds.minY, bounds.maxY),
  };
}

/** 화면의 한 점을 기준으로 배율을 바꿉니다. 그 점 아래의 칸은 제자리에 남습니다. 배율은 한계 안으로 자릅니다. */
export function zoomAt(view: BoardView, nextZoom: number, anchor: Point): BoardView {
  const zoom = clamp(nextZoom, MIN_ZOOM, MAX_ZOOM);
  const boardX = (anchor.x - view.x) / view.zoom;
  const boardY = (anchor.y - view.y) / view.zoom;

  return { x: anchor.x - boardX * zoom, y: anchor.y - boardY * zoom, zoom };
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
  const nextVelocity = {
    x: decay(velocity.x, next.x < bounds.minX || next.x > bounds.maxX, elapsed),
    y: decay(velocity.y, next.y < bounds.minY || next.y > bounds.maxY, elapsed),
  };

  return {
    view: next,
    velocity: nextVelocity,
    isStopped: Math.hypot(nextVelocity.x, nextVelocity.y) <= STOP_SPEED,
  };
}

/** 두 번 탭했을 때 갈 배율. 충분히 크면 한눈에 보기로 줄이고, 아니면 1배로 돌아옵니다. */
export function nextDoubleTapZoom(zoom: number) {
  return zoom > DOUBLE_TAP_SHRINK_ABOVE ? DOUBLE_TAP_SHRUNK_ZOOM : 1;
}
