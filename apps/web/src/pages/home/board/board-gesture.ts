import { isMotionReduced } from '@/pages/home/is-motion-reduced';

import type { BoardRange } from './board-layout';
import {
  type BoardView,
  type MoveSample,
  type Point,
  MAX_ZOOM,
  VELOCITY_WINDOW_MS,
  ZOOMED_OUT_BELOW,
  clampToBounds,
  focusView,
  getBounds,
  glideStep,
  homeView,
  minZoomOf,
  nextDoubleTapZoom,
  openedRingView,
  releaseVelocity,
  rubberBand,
  zoomAt,
} from './board-physics';

/** 시안 화면의 폭. 이보다 좁은 폰에서는 프레임 보드 전체를 폭 비율만큼 줄여 시안과 같은 구성을 보여 줍니다. */
export const DESIGN_WIDTH = 402;

/** 이보다 적게 움직이면 끌기가 아니라 탭입니다. */
const TAP_SLOP_PX = 6;
/** 이보다 오래 누르고 있다 떼면 탭으로 보지 않습니다. */
const TAP_MAX_MS = 350;
/** 이 안에 두 번 탭하면 두 번 탭입니다. */
const DOUBLE_TAP_MS = 280;
/** 끌기 뒤에 따라오는 클릭을 막는 시간. 손을 뗀 직전에만 막아 다음 탭은 그대로 둡니다. */
const SUPPRESS_CLICK_MS = 300;
/** 위아래 UI가 사라지는 모션이 끝나는 시간입니다. 더 빨리 손을 떼도 이만큼은 숨겨 두어, 사라지다 말고 돌아오지 않게 합니다. */
const MIN_PANNING_MS = 400;
/** 한계 밖에서 놓았을 때 제자리로 돌아오는 시간과 모션입니다. */
const SPRING_BACK_MS = 350;
const SPRING_BACK_TRANSITION = `transform ${SPRING_BACK_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1)`;
/** 누른 카드를 크게 볼 때와 원래 자리로 돌아올 때의 시간과 모션입니다. */
const FOCUS_MS = 650;
const RELEASE_MS = 400;
const focusTransition = (ms: number) => `transform ${ms}ms cubic-bezier(0.22, 0.8, 0.24, 1)`;
/** 휠 한 칸(deltaY 1)마다 바뀌는 배율의 지수. 트랙패드 두 손가락 벌리기는 `ctrlKey`가 붙어 더 크게 줍니다. */
const WHEEL_ZOOM_RATE = 0.0015;
const PINCH_WHEEL_ZOOM_RATE = 0.01;
/** 휠로 확대할 때 매 프레임 목표 배율에 다가가는 비율과 범위 안으로 돌아오는 비율입니다. */
const ZOOM_EASE = 0.22;
const ZOOM_BOUNDS_EASE = 0.35;
/** 목표 배율과 이만큼 가까워지면 도착으로 봅니다. */
const ZOOM_ARRIVED = 0.002;

/** 마지막으로 떼어 낸 프레임 보드의 보기 값. 다른 화면에 다녀와도 보던 자리로 돌아오려고 모듈에 둡니다. 앱을 새로 열면 비어 있습니다. */
let lastView: BoardView | null = null;

interface Press {
  start: Point;
  time: number;
  isMoved: boolean;
  /** 움직이던 프레임 보드를 멈춘 누름. 탭이어도 칸을 누르지 않습니다. */
  isStopping: boolean;
}

interface GestureState {
  screen: HTMLElement;
  /** 이동 한계와 가장 작은 배율이 나오는 고리. 손가락이 닿아 있는 동안에는 바꾸지 않습니다. 바꾸면 끌던 판이 새 한계로 튑니다. */
  range: BoardRange;
  /** 지금 그리는 고리. 손가락을 다 떼면 `range`가 이 값이 됩니다. */
  shownRange: BoardRange;
  onPanningChange: (isPanning: boolean) => void;
  /** `data-panning`을 붙인 시각과 떼려고 기다리는 타이머 */
  panningSince: number;
  panningTimer: ReturnType<typeof setTimeout> | undefined;
  /** 화면 px을 시안 px로 바꾸는 비율. 계산은 모두 시안 px로 하고 그릴 때만 곱합니다. */
  fitScale: number;
  board: HTMLElement;
  view: BoardView;
  /** 카드를 크게 보기 전의 자리와 배율. 크게 보는 동안에만 있습니다. */
  viewBeforeFocus: BoardView | null;
  pointers: Map<number, Point>;
  drag: { start: Point; origin: BoardView } | null;
  pinch: { distance: number; zoom: number } | null;
  press: Press | null;
  samples: MoveSample[];
  frame: number;
  isAnimating: boolean;
  springUntil: number;
  zoomTarget: number | null;
  lastTapTime: number;
  lastPointerType: string;
  suppressClickUntil: number;
}

const screenSize = (state: GestureState): Point => ({
  x: state.screen.clientWidth / state.fitScale,
  y: state.screen.clientHeight / state.fitScale,
});

function localPoint(state: GestureState, event: { clientX: number; clientY: number }): Point {
  const rect = state.screen.getBoundingClientRect();

  return {
    x: (event.clientX - rect.left) / state.fitScale,
    y: (event.clientY - rect.top) / state.fitScale,
  };
}

function render(state: GestureState, transition = 'none') {
  const { x, y, zoom } = state.view;
  const { fitScale } = state;

  state.board.style.transition = transition;
  state.board.style.transform = `translate(${x * fitScale}px, ${y * fitScale}px) scale(${zoom * fitScale})`;
  state.screen.toggleAttribute('data-zoomed-out', zoom < ZOOMED_OUT_BELOW);
}

const boundsAt = (state: GestureState, zoom: number) =>
  getBounds(screenSize(state), zoom, state.range);

const minZoom = (state: GestureState) => minZoomOf(screenSize(state), state.range);

function screenCenter(state: GestureState): Point {
  const size = screenSize(state);

  return { x: size.x / 2, y: size.y / 2 };
}

function isMoving(state: GestureState) {
  return state.isAnimating || performance.now() < state.springUntil;
}

/** 제자리로 돌아오던 CSS 전환을 화면에 보이던 자리에서 멈춥니다. 안 그러면 다시 잡을 때 목표 자리로 튑니다. */
function freezeSpringBack(state: GestureState) {
  if (performance.now() >= state.springUntil) return;

  state.springUntil = 0;
  const { transform } = getComputedStyle(state.board);
  if (!transform || transform === 'none' || typeof DOMMatrixReadOnly === 'undefined') return;

  const matrix = new DOMMatrixReadOnly(transform);
  const { fitScale } = state;
  state.view = { x: matrix.e / fitScale, y: matrix.f / fitScale, zoom: matrix.a / fitScale };
  render(state);
}

function stopMotion(state: GestureState) {
  cancelAnimationFrame(state.frame);
  state.isAnimating = false;
  state.zoomTarget = null;
  freezeSpringBack(state);
}

function springBack(state: GestureState) {
  state.isAnimating = false;
  const floor = minZoom(state);
  const view =
    state.view.zoom < floor ? zoomAt(state.view, floor, screenCenter(state), floor) : state.view;
  const next = clampToBounds(view, boundsAt(state, view.zoom));
  if (next.x === state.view.x && next.y === state.view.y && next.zoom === state.view.zoom) return;

  state.view = next;
  state.springUntil = performance.now() + SPRING_BACK_MS;
  render(state, SPRING_BACK_TRANSITION);
}

function glide(state: GestureState, initialVelocity: Point) {
  let velocity = initialVelocity;
  let last = performance.now();

  const step = (now: number) => {
    const bounds = boundsAt(state, state.view.zoom);
    const next = glideStep(state.view, velocity, bounds, Math.max(0, now - last));
    last = now;
    state.view = next.view;
    velocity = next.velocity;
    render(state);

    if (next.isStopped) springBack(state);
    else state.frame = requestAnimationFrame(step);
  };
  state.isAnimating = true;
  state.frame = requestAnimationFrame(step);
}

function animateZoom(state: GestureState, requested: number, anchor: Point) {
  const floor = minZoom(state);
  const target = Math.min(MAX_ZOOM, Math.max(floor, requested));
  stopMotion(state);
  state.zoomTarget = target;

  const step = () => {
    const { zoom } = state.view;
    const eased = zoom + (target - zoom) * ZOOM_EASE;
    const zoomed = zoomAt(
      state.view,
      Math.abs(target - eased) < ZOOM_ARRIVED ? target : eased,
      anchor,
      floor,
    );
    const inside = clampToBounds(zoomed, boundsAt(state, zoomed.zoom));
    state.view = {
      ...zoomed,
      x: zoomed.x + (inside.x - zoomed.x) * ZOOM_BOUNDS_EASE,
      y: zoomed.y + (inside.y - zoomed.y) * ZOOM_BOUNDS_EASE,
    };
    render(state);

    if (zoomed.zoom === target) {
      state.zoomTarget = null;
      springBack(state);
    } else state.frame = requestAnimationFrame(step);
  };
  state.isAnimating = true;
  state.frame = requestAnimationFrame(step);
}

function startPanning(state: GestureState) {
  if (state.screen.hasAttribute('data-panning')) return;

  state.panningSince = performance.now();
  state.screen.toggleAttribute('data-panning', true);
  state.onPanningChange(true);
}

/** 손가락을 다 뗐을 때 부릅니다. 기다리는 사이에 다시 손을 대면 `onPointerDown`이 타이머를 지워 숨긴 채로 둡니다. */
function endPanningSoon(state: GestureState) {
  if (!state.screen.hasAttribute('data-panning')) return;

  const waitMs = Math.max(0, state.panningSince + MIN_PANNING_MS - performance.now());
  state.panningTimer = setTimeout(() => {
    state.screen.toggleAttribute('data-panning', false);
    state.onPanningChange(false);
  }, waitMs);
}

function startPinch(state: GestureState) {
  const [first, second] = [...state.pointers.values()];

  state.pinch = {
    distance: Math.hypot(first.x - second.x, first.y - second.y),
    zoom: state.view.zoom,
  };
  state.drag = null;
  if (state.press) state.press.isMoved = true;
}

function onPointerDown(state: GestureState, event: PointerEvent) {
  if (event.pointerType === 'mouse' && event.button !== 0) return;

  clearTimeout(state.panningTimer);
  const isStopping = isMoving(state);
  stopMotion(state);
  state.lastPointerType = event.pointerType;
  state.pointers.set(event.pointerId, localPoint(state, event));

  if (state.pointers.size === 2) {
    for (const id of state.pointers.keys()) state.screen.setPointerCapture(id);
    startPinch(state);
    return;
  }
  if (state.pointers.size > 2) return;

  const start = { x: event.clientX, y: event.clientY };
  state.drag = { start, origin: state.view };
  state.press = { start, time: performance.now(), isMoved: false, isStopping };
  state.samples = [{ x: state.view.x, y: state.view.y, time: performance.now() }];
}

function movePinch(state: GestureState) {
  if (!state.pinch) return;

  startPanning(state);
  const [first, second] = [...state.pointers.values()];
  const distance = Math.hypot(first.x - second.x, first.y - second.y);
  const center = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };

  const nextZoom = (state.pinch.zoom * distance) / state.pinch.distance;

  state.view = zoomAt(state.view, nextZoom, center, minZoom(state));
  render(state);
}

function markMoved(state: GestureState, event: PointerEvent) {
  const { press } = state;
  if (!press || press.isMoved) return;
  if (Math.hypot(event.clientX - press.start.x, event.clientY - press.start.y) < TAP_SLOP_PX)
    return;

  press.isMoved = true;
  state.screen.setPointerCapture(event.pointerId);
  state.screen.toggleAttribute('data-dragging', true);
  startPanning(state);
}

function onPointerMove(state: GestureState, event: PointerEvent) {
  if (!state.pointers.has(event.pointerId)) return;

  state.pointers.set(event.pointerId, localPoint(state, event));
  if (state.pinch && state.pointers.size === 2) {
    movePinch(state);
    return;
  }
  if (!state.drag) return;

  markMoved(state, event);
  const { start, origin } = state.drag;
  const dragged = {
    ...origin,
    x: origin.x + (event.clientX - start.x) / state.fitScale,
    y: origin.y + (event.clientY - start.y) / state.fitScale,
  };
  state.view = rubberBand(dragged, boundsAt(state, origin.zoom));
  render(state);

  const now = performance.now();
  state.samples.push({ x: state.view.x, y: state.view.y, time: now });
  while (state.samples.length > 2 && now - state.samples[0].time > VELOCITY_WINDOW_MS) {
    state.samples.shift();
  }
}

function toggleZoom(state: GestureState, event: MouseEvent) {
  const nextZoom = nextDoubleTapZoom(state.view.zoom, minZoom(state));

  animateZoom(state, nextZoom, localPoint(state, event));
}

/** 두 번 탭이면 배율을 바꿉니다. 아니면 누르고 있던 사이 고리가 줄어 한계 밖에 남았을 판을 맞춥니다. */
function handleTap(state: GestureState, event: PointerEvent) {
  const now = performance.now();
  const isTouch = event.pointerType === 'touch';
  if (isTouch && now - state.lastTapTime <= DOUBLE_TAP_MS) {
    state.lastTapTime = 0;
    toggleZoom(state, event);
    return;
  }

  if (isTouch) state.lastTapTime = now;
  springBack(state);
}

function liftPinchFinger(state: GestureState) {
  if (state.pointers.size === 2) {
    startPinch(state);
    return;
  }
  if (state.pointers.size > 2) return;

  state.pinch = null;
  state.screen.toggleAttribute('data-dragging', false);
  state.suppressClickUntil = performance.now() + SUPPRESS_CLICK_MS;
  springBack(state);
}

function onPointerUp(state: GestureState, event: PointerEvent) {
  if (!state.pointers.delete(event.pointerId)) return;
  if (state.pointers.size === 0) {
    state.range = state.shownRange;
    endPanningSoon(state);
  }

  if (state.pinch) {
    liftPinchFinger(state);
    return;
  }
  if (!state.drag) {
    if (state.pointers.size === 0) springBack(state);
    return;
  }

  state.drag = null;
  state.screen.toggleAttribute('data-dragging', false);
  const now = performance.now();
  const { press } = state;
  const isTap = press !== null && !press.isMoved && now - press.time < TAP_MAX_MS;
  if (isTap && !press.isStopping) {
    handleTap(state, event);
    return;
  }

  state.suppressClickUntil = now + SUPPRESS_CLICK_MS;
  const velocity = event.type === 'pointerup' ? releaseVelocity(state.samples, now) : null;
  if (velocity) glide(state, velocity);
  else springBack(state);
}

function onWheel(state: GestureState, event: WheelEvent) {
  event.preventDefault();

  const rate = event.ctrlKey ? PINCH_WHEEL_ZOOM_RATE : WHEEL_ZOOM_RATE;
  const base = state.zoomTarget ?? state.view.zoom;
  animateZoom(state, base * Math.exp(-event.deltaY * rate), screenCenter(state));
}

function onDoubleClick(state: GestureState, event: MouseEvent) {
  if (state.lastPointerType === 'mouse') toggleZoom(state, event);
}

/** 키보드로 화면 밖 칸에 포커스가 가면, 그 칸이 화면 가운데에 오도록 프레임 보드를 옮깁니다. 탭이나 시트를 닫으며 포커스를 돌려준 경우(포커스 링이 안 보임)는 옮기지 않습니다. */
function onFocusIn(state: GestureState, event: FocusEvent) {
  if (!(event.target instanceof HTMLElement) || state.pointers.size > 0) return;
  if (!event.target.matches(':focus-visible')) return;

  const screenRect = state.screen.getBoundingClientRect();
  const rect = event.target.getBoundingClientRect();
  const isVisible =
    rect.left >= screenRect.left &&
    rect.right <= screenRect.right &&
    rect.top >= screenRect.top &&
    rect.bottom <= screenRect.bottom;
  if (isVisible) return;

  stopMotion(state);
  const shifted = {
    ...state.view,
    x:
      state.view.x +
      (screenRect.left + screenRect.width / 2 - (rect.left + rect.width / 2)) / state.fitScale,
    y:
      state.view.y +
      (screenRect.top + screenRect.height / 2 - (rect.top + rect.height / 2)) / state.fitScale,
  };
  state.view = clampToBounds(shifted, boundsAt(state, shifted.zoom));
  state.springUntil = performance.now() + SPRING_BACK_MS;
  render(state, SPRING_BACK_TRANSITION);
}

/** 브라우저가 포커스된 칸을 보이려고 화면을 스크롤하면 되돌립니다. 위치는 `transform`만으로 정합니다. */
function resetScroll(state: GestureState) {
  state.screen.scrollTop = 0;
  state.screen.scrollLeft = 0;
}

function onClickCapture(state: GestureState, event: MouseEvent) {
  if (performance.now() > state.suppressClickUntil) return;

  event.preventDefault();
  event.stopPropagation();
}

/** 마지막으로 뗐을 때의 자리를 지금 화면과 고리의 한계 안으로 맞춰 돌려줍니다. 되돌리지 않거나 뗀 적이 없으면 처음 자리입니다. */
function startView(screen: HTMLElement, fitScale: number, options: BoardGestureOptions) {
  const size = { x: screen.clientWidth / fitScale, y: screen.clientHeight / fitScale };
  if (!options.canRestoreView || !lastView) return homeView(size);

  const center = { x: size.x / 2, y: size.y / 2 };
  const restored = zoomAt(lastView, lastView.zoom, center, minZoomOf(size, options.range));

  return clampToBounds(restored, getBounds(size, restored.zoom, options.range));
}

/** 새 고리가 열리면 한눈에 보이게 줄이며 새 사진 쪽으로 옮깁니다. 손가락이 닿아 있으면 보던 자리를 빼앗지 않고, 한계가 그대로거나 넓어지기만 하면 돌던 확대나 관성을 끊지 않습니다. */
function changeRange(state: GestureState, range: BoardRange) {
  state.shownRange = range;
  if (state.pointers.size > 0) return;
  if (state.viewBeforeFocus) {
    state.range = range;
    return;
  }

  const previous = state.range;
  const hasNewRing = range.radius > previous.radius;
  const isLimitKept =
    range.radius === previous.radius && (previous.isInviteOnly || !range.isInviteOnly);
  state.range = range;
  if (isLimitKept) return;

  stopMotion(state);
  if (!hasNewRing) {
    springBack(state);
    return;
  }

  const isAnimated = !isMotionReduced();
  state.view = openedRingView(screenSize(state), range);
  if (isAnimated) state.springUntil = performance.now() + SPRING_BACK_MS;
  render(state, isAnimated ? SPRING_BACK_TRANSITION : 'none');
}

/** 다 커진 카드를 또렷하게 다시 그리게 합니다. 보드의 `will-change`가 켜져 있으면 브라우저가 1배로 그린 그림을 늘려 보여 줘서 이름과 사진이 흐립니다. */
function sharpen(state: GestureState) {
  if (state.viewBeforeFocus) state.board.style.willChange = 'auto';
}

function moveTo(state: GestureState, view: BoardView, ms: number) {
  state.view = view;
  state.board.style.willChange = '';
  if (isMotionReduced()) {
    render(state);
    sharpen(state);
    return;
  }

  state.springUntil = performance.now() + ms;
  render(state, focusTransition(ms));
}

/** 화면에 보이는 `card`를 재서 `frame`을 채우게 키웁니다. 이미 크게 보는 중이면 돌아갈 자리는 처음 것을 지킵니다. */
function focusCard(state: GestureState, card: HTMLElement, frame: FocusFrame) {
  stopMotion(state);
  state.viewBeforeFocus ??= state.view;

  const { view } = state;
  const rect = card.getBoundingClientRect();
  const center = localPoint(state, {
    clientX: rect.left + rect.width / 2,
    clientY: rect.top + rect.height / 2,
  });
  const cardCenter = { x: (center.x - view.x) / view.zoom, y: (center.y - view.y) / view.zoom };
  const top = localPoint(state, { clientX: 0, clientY: frame.top }).y;
  const bottom = localPoint(state, { clientX: 0, clientY: frame.bottom }).y;

  moveTo(state, focusView(screenSize(state), cardCenter, { top, bottom }), FOCUS_MS);
}

/** 크게 보기 전의 자리로 돌아갑니다. 그사이 고리가 바뀌었으면 새 한계 안으로 맞춥니다. */
function releaseFocus(state: GestureState) {
  if (!state.viewBeforeFocus) return;

  const before = state.viewBeforeFocus;
  state.viewBeforeFocus = null;
  const view = zoomAt(before, before.zoom, screenCenter(state), minZoom(state));
  moveTo(state, clampToBounds(view, boundsAt(state, view.zoom)), RELEASE_MS);
}

/** 붙인 이벤트를 떼고, 다음 진입에서 이어 보도록 지금 자리와 배율을 남깁니다. */
function detachBoardGesture(state: GestureState, controller: AbortController) {
  controller.abort();
  cancelAnimationFrame(state.frame);
  clearTimeout(state.panningTimer);
  lastView = state.viewBeforeFocus ?? state.view;
}

function listen(state: GestureState, signal: AbortSignal) {
  const { screen } = state;
  const options = { signal };
  screen.addEventListener('pointerdown', (event) => onPointerDown(state, event), options);
  screen.addEventListener('pointermove', (event) => onPointerMove(state, event), options);
  screen.addEventListener('pointerup', (event) => onPointerUp(state, event), options);
  screen.addEventListener('pointercancel', (event) => onPointerUp(state, event), options);
  screen.addEventListener('wheel', (event) => onWheel(state, event), {
    ...options,
    passive: false,
  });
  screen.addEventListener('dblclick', (event) => onDoubleClick(state, event), options);
  screen.addEventListener('click', (event) => onClickCapture(state, event), {
    ...options,
    capture: true,
  });
  state.board.addEventListener(
    'transitionend',
    (event) => {
      if (event.target === state.board) sharpen(state);
    },
    options,
  );
  screen.addEventListener('dragstart', (event) => event.preventDefault(), options);
  screen.addEventListener('focusin', (event) => onFocusIn(state, event), options);
  screen.addEventListener('scroll', () => resetScroll(state), options);
}

/** 크게 볼 카드가 채울 위아래 끝(뷰포트 기준 px) */
export interface FocusFrame {
  top: number;
  bottom: number;
}

interface BoardGestureOptions {
  /** `true`면 마지막으로 뗐을 때의 자리와 배율로 시작합니다. 뗀 적이 없으면 처음 자리입니다. */
  canRestoreView: boolean;
  /** 처음 그리는 고리. 바뀌면 돌려받은 `changeRange`로 알립니다. */
  range: BoardRange;
  /** 끌기(6px 넘게)나 두 손가락 확대가 시작되면 `true`로, 손가락을 다 떼고 시작한 지 0.4초가 지나면 `false`로 불립니다. */
  onPanningChange: (isPanning: boolean) => void;
}

/**
 * @description 화면에 프레임 보드 끌기, 관성, 두 손가락 확대, 두 번 탭, 휠 확대를 붙입니다.
 *
 * @remarks
 * 움직이는 동안 React 상태를 바꾸지 않고 `board`의 `transform`에 바로 씁니다. 끌다가 놓거나 움직이던 프레임 보드를 탭해 멈추면 칸의 클릭을 막습니다. 배율이 작아지면 `screen`에 `data-zoomed-out`을, 끄는 동안 `data-dragging`을, `onPanningChange`가 `true`인 동안 `data-panning`을 붙입니다(하단 탭 바가 보고 숨습니다).
 * @param screen 손가락을 받는 화면. `touch-action: none`이어야 브라우저의 스크롤과 확대가 끼어들지 않습니다. 시안(402px)보다 좁으면 프레임 보드 전체를 폭 비율만큼 줄입니다.
 * @param board 움직일 프레임 보드. `transform-origin`이 왼쪽 위여야 합니다.
 * @returns 붙인 이벤트를 떼며 지금 자리와 배율을 남기는 `detach`, 그리는 고리가 바뀌면 부르는 `changeRange`, 카드 하나를 크게 보는 `focusCard`와 되돌리는 `releaseFocus`
 * @internal
 */
export function attachBoardGesture(
  screen: HTMLElement,
  board: HTMLElement,
  options: BoardGestureOptions,
) {
  const fitScale = screen.clientWidth > 0 ? Math.min(1, screen.clientWidth / DESIGN_WIDTH) : 1;
  const state: GestureState = {
    screen,
    range: options.range,
    shownRange: options.range,
    onPanningChange: options.onPanningChange,
    panningSince: 0,
    panningTimer: undefined,
    fitScale,
    board,
    view: startView(screen, fitScale, options),
    viewBeforeFocus: null,
    pointers: new Map(),
    drag: null,
    pinch: null,
    press: null,
    samples: [],
    frame: 0,
    isAnimating: false,
    springUntil: 0,
    zoomTarget: null,
    lastTapTime: 0,
    lastPointerType: '',
    suppressClickUntil: 0,
  };
  render(state);

  const controller = new AbortController();
  listen(state, controller.signal);

  return {
    detach: () => detachBoardGesture(state, controller),
    changeRange: (range: BoardRange) => changeRange(state, range),
    focusCard: (card: HTMLElement, frame: FocusFrame) => focusCard(state, card, frame),
    releaseFocus: () => releaseFocus(state),
  };
}
