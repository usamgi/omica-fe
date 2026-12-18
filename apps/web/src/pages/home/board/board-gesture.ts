import {
  type BoardView,
  type MoveSample,
  type Point,
  MAX_ZOOM,
  MIN_ZOOM,
  VELOCITY_WINDOW_MS,
  ZOOMED_OUT_BELOW,
  clampToBounds,
  getBounds,
  glideStep,
  homeView,
  nextDoubleTapZoom,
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
/** 한계 밖에서 놓았을 때 제자리로 돌아오는 시간과 모션입니다. */
const SPRING_BACK_MS = 350;
const SPRING_BACK_TRANSITION = `transform ${SPRING_BACK_MS}ms cubic-bezier(0.2, 0.8, 0.2, 1)`;
/** 마지막 움직임 뒤 하단 탭 바를 다시 올리기까지 기다리는 시간. 짧게 여러 번 끌 때 탭 바가 깜빡이며 오르내리지 않게 합니다. */
const TAB_BAR_RETURN_DELAY_MS = 500;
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
  /** 화면 px을 시안 px로 바꾸는 비율. 계산은 모두 시안 px로 하고 그릴 때만 곱합니다. */
  fitScale: number;
  board: HTMLElement;
  view: BoardView;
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
  movingTimer: ReturnType<typeof setTimeout> | undefined;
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

function render(state: GestureState, isSpringBack = false) {
  const { x, y, zoom } = state.view;
  const { fitScale } = state;

  state.board.style.transition = isSpringBack ? SPRING_BACK_TRANSITION : 'none';
  state.board.style.transform = `translate(${x * fitScale}px, ${y * fitScale}px) scale(${zoom * fitScale})`;
  state.screen.toggleAttribute('data-zoomed-out', zoom < ZOOMED_OUT_BELOW);
}

/** 움직이는 동안 `screen`에 `data-board-moving`을 붙이고, 마지막 움직임 뒤 잠깐 조용하면 뗍니다. 손가락을 댄 채 멈춰 있으면 떼지 않습니다. */
function markBoardMoving(state: GestureState, settleMs = 0) {
  state.screen.toggleAttribute('data-board-moving', true);
  clearTimeout(state.movingTimer);
  state.movingTimer = setTimeout(() => {
    const isHolding =
      state.pinch !== null || (state.drag !== null && state.press?.isMoved === true);
    if (isHolding) markBoardMoving(state);
    else state.screen.toggleAttribute('data-board-moving', false);
  }, settleMs + TAB_BAR_RETURN_DELAY_MS);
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
  const next = clampToBounds(state.view, getBounds(screenSize(state), state.view.zoom));
  if (next.x === state.view.x && next.y === state.view.y) return;

  state.view = next;
  state.springUntil = performance.now() + SPRING_BACK_MS;
  render(state, true);
  markBoardMoving(state, SPRING_BACK_MS);
}

function glide(state: GestureState, initialVelocity: Point) {
  let velocity = initialVelocity;
  let last = performance.now();

  const step = (now: number) => {
    const bounds = getBounds(screenSize(state), state.view.zoom);
    const next = glideStep(state.view, velocity, bounds, Math.max(0, now - last));
    last = now;
    state.view = next.view;
    velocity = next.velocity;
    render(state);
    markBoardMoving(state);

    if (next.isStopped) springBack(state);
    else state.frame = requestAnimationFrame(step);
  };
  state.isAnimating = true;
  state.frame = requestAnimationFrame(step);
}

function animateZoom(state: GestureState, requested: number, anchor: Point) {
  const target = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, requested));
  stopMotion(state);
  state.zoomTarget = target;

  const step = () => {
    const { zoom } = state.view;
    const eased = zoom + (target - zoom) * ZOOM_EASE;
    const zoomed = zoomAt(
      state.view,
      Math.abs(target - eased) < ZOOM_ARRIVED ? target : eased,
      anchor,
    );
    const inside = clampToBounds(zoomed, getBounds(screenSize(state), zoomed.zoom));
    state.view = {
      ...zoomed,
      x: zoomed.x + (inside.x - zoomed.x) * ZOOM_BOUNDS_EASE,
      y: zoomed.y + (inside.y - zoomed.y) * ZOOM_BOUNDS_EASE,
    };
    render(state);
    markBoardMoving(state);

    if (zoomed.zoom === target) {
      state.zoomTarget = null;
      springBack(state);
    } else state.frame = requestAnimationFrame(step);
  };
  state.isAnimating = true;
  state.frame = requestAnimationFrame(step);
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
  if (event.target instanceof Element && event.target.closest('[data-no-drag]')) return;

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

  const [first, second] = [...state.pointers.values()];
  const distance = Math.hypot(first.x - second.x, first.y - second.y);
  const center = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };

  state.view = zoomAt(state.view, (state.pinch.zoom * distance) / state.pinch.distance, center);
  render(state);
  markBoardMoving(state);
}

function markMoved(state: GestureState, event: PointerEvent) {
  const { press } = state;
  if (!press || press.isMoved) return;
  if (Math.hypot(event.clientX - press.start.x, event.clientY - press.start.y) < TAP_SLOP_PX)
    return;

  press.isMoved = true;
  state.screen.setPointerCapture(event.pointerId);
  state.screen.toggleAttribute('data-dragging', true);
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
  const bounds = getBounds(screenSize(state), origin.zoom);
  state.view = {
    ...origin,
    x: rubberBand(origin.x + (event.clientX - start.x) / state.fitScale, bounds.minX, bounds.maxX),
    y: rubberBand(origin.y + (event.clientY - start.y) / state.fitScale, bounds.minY, bounds.maxY),
  };
  render(state);
  if (state.press?.isMoved) markBoardMoving(state);

  const now = performance.now();
  state.samples.push({ x: state.view.x, y: state.view.y, time: now });
  while (state.samples.length > 2 && now - state.samples[0].time > VELOCITY_WINDOW_MS) {
    state.samples.shift();
  }
}

function handleTouchTap(state: GestureState, event: PointerEvent) {
  const now = performance.now();
  if (now - state.lastTapTime > DOUBLE_TAP_MS) {
    state.lastTapTime = now;
    return;
  }

  state.lastTapTime = 0;
  animateZoom(state, nextDoubleTapZoom(state.view.zoom), localPoint(state, event));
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

  if (state.pinch) {
    liftPinchFinger(state);
    return;
  }
  if (!state.drag) return;

  state.drag = null;
  state.screen.toggleAttribute('data-dragging', false);
  const now = performance.now();
  const { press } = state;
  const isTap = press !== null && !press.isMoved && now - press.time < TAP_MAX_MS;
  if (isTap && !press.isStopping) {
    if (event.pointerType === 'touch') handleTouchTap(state, event);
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
  const size = screenSize(state);
  animateZoom(state, base * Math.exp(-event.deltaY * rate), { x: size.x / 2, y: size.y / 2 });
}

function onDoubleClick(state: GestureState, event: MouseEvent) {
  if (state.lastPointerType !== 'mouse') return;

  animateZoom(state, nextDoubleTapZoom(state.view.zoom), localPoint(state, event));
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
  state.view = clampToBounds(shifted, getBounds(screenSize(state), shifted.zoom));
  state.springUntil = performance.now() + SPRING_BACK_MS;
  render(state, true);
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

/** 마지막으로 뗐을 때의 자리를 지금 화면의 이동 범위 안으로 맞춰 돌려줍니다. 되돌리지 않거나 뗀 적이 없으면 처음 자리입니다. */
function startView(screen: HTMLElement, fitScale: number, canRestoreView: boolean) {
  const size = { x: screen.clientWidth / fitScale, y: screen.clientHeight / fitScale };
  const restored = canRestoreView ? lastView : null;

  return restored ? clampToBounds(restored, getBounds(size, restored.zoom)) : homeView(size);
}

/** 붙인 이벤트와 움직임 표시를 떼고, 다음 진입에서 이어 보도록 지금 자리와 배율을 남깁니다. */
function detachBoardGesture(state: GestureState, controller: AbortController) {
  controller.abort();
  cancelAnimationFrame(state.frame);
  clearTimeout(state.movingTimer);
  state.screen.toggleAttribute('data-board-moving', false);
  lastView = state.view;
}

/**
 * @description 화면에 프레임 보드 끌기, 관성, 두 손가락 확대, 두 번 탭, 휠 확대를 붙입니다.
 *
 * @remarks
 * 움직이는 동안 React 상태를 바꾸지 않고 `board`의 `transform`에 바로 쓰고, `data-no-drag`가 붙은 요소에서 시작한 터치는 끌지 않습니다. 끌다가 놓거나 움직이던 프레임 보드를 탭해 멈추면 칸의 클릭을 막습니다. 배율이 작아지면 `screen`에 `data-zoomed-out`을, 끄는 동안 `data-dragging`을, 끌기부터 관성과 확대까지 움직이는 동안과 멈춘 뒤 0.5초 동안 `data-board-moving`을 붙입니다(하단 탭 바가 보고 숨습니다).
 * @param screen 손가락을 받는 화면. `touch-action: none`이어야 브라우저의 스크롤과 확대가 끼어들지 않습니다. 시안(402px)보다 좁으면 프레임 보드 전체를 폭 비율만큼 줄입니다.
 * @param board 움직일 프레임 보드. `transform-origin`이 왼쪽 위여야 합니다.
 * @param canRestoreView `true`면 마지막으로 뗐을 때의 자리와 배율로 시작합니다. 뗀 적이 없으면 처음 자리입니다.
 * @returns 붙인 이벤트를 떼는 함수. 뗄 때 지금 자리와 배율을 남깁니다.
 * @internal
 */
export function attachBoardGesture(
  screen: HTMLElement,
  board: HTMLElement,
  canRestoreView: boolean,
) {
  const fitScale = screen.clientWidth > 0 ? Math.min(1, screen.clientWidth / DESIGN_WIDTH) : 1;
  const state: GestureState = {
    screen,
    fitScale,
    board,
    view: startView(screen, fitScale, canRestoreView),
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
    movingTimer: undefined,
  };
  render(state);

  const controller = new AbortController();
  const options = { signal: controller.signal };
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
  screen.addEventListener('dragstart', (event) => event.preventDefault(), options);
  screen.addEventListener('focusin', (event) => onFocusIn(state, event), options);
  screen.addEventListener('scroll', () => resetScroll(state), options);

  return () => detachBoardGesture(state, controller);
}
