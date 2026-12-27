import type { BoardReaction } from '@/pages/home/home-types';

import { CARD_HEIGHT, CARD_WIDTH } from '@/pages/home/board/board-layout';
import { REACT_CONFIG } from './react-config';
import {
  isCardVisible,
  maxConcurrent,
  nextGapMs,
  pickNextPop,
  type PlannedPop,
  type Random,
  type ReactionStage,
  reactionStage,
  type Rect,
  type ViewRegion,
} from './reaction-rules';

/** 프레임 보드 위 칸의 왼쪽 위(시안 px) */
export interface SlotPoint {
  x: number;
  y: number;
}

/** 뿅을 띄울 수 있는 친구 카드 */
export interface LoopCard {
  id: string;
  slot: SlotPoint;
  reactions: readonly BoardReaction[];
}

/** 지금 화면에서 잰 프레임 보드 */
export interface BoardMeasurement {
  /** 시안 배율(화면 폭 맞춤을 뺀 값) */
  zoom: number;
  /** 시안 px 하나가 화면에서 차지하는 CSS px */
  scale: number;
  /** 화면 위 프레임 보드 왼쪽 위 */
  origin: { left: number; top: number };
  region: ViewRegion;
}

/** 떠 있는 뿅. 자리는 프레임 보드 왼쪽 위에서 잰 시안 px라 끌면 함께 움직입니다. */
export interface ActivePop {
  key: number;
  cardId: string;
  reaction: BoardReaction;
  x: number;
  y: number;
  width: number;
  height: number;
  isLeaving: boolean;
}

interface LoopDeps {
  /** 프레임 보드를 잴 수 없으면(아직 그리지 않음) `null` */
  measure: () => BoardMeasurement | null;
  getCards: () => readonly LoopCard[];
  /** 보이는 카드 수를 셀 때 쓰는 모든 사진 칸(내 칸 포함) */
  getPhotoSlots: () => readonly SlotPoint[];
  random: Random;
  onChange: (pops: readonly ActivePop[]) => void;
}

function cardRect(slot: SlotPoint, measurement: BoardMeasurement): Rect {
  const { origin, scale } = measurement;

  return {
    left: origin.left + slot.x * scale,
    top: origin.top + slot.y * scale,
    right: origin.left + (slot.x + CARD_WIDTH) * scale,
    bottom: origin.top + (slot.y + CARD_HEIGHT) * scale,
  };
}

function nameChipOf(slot: SlotPoint): Rect {
  const { nameChip } = REACT_CONFIG;

  return {
    left: slot.x + nameChip.left,
    top: slot.y + nameChip.top,
    right: slot.x + nameChip.right,
    bottom: slot.y + nameChip.bottom,
  };
}

function isAllowed(pop: ActivePop, stage: ReactionStage) {
  if (stage === 'none') return false;

  return stage === 'all' || pop.reaction.kind === 'emoji';
}

interface LoopState {
  deps: LoopDeps;
  timers: Set<ReturnType<typeof setTimeout>>;
  tickTimer: ReturnType<typeof setTimeout> | undefined;
  /** 다음 뿅을 띄워도 되는 시각(`Date.now()` 기준) */
  nextSpawnAt: number;
  pops: ActivePop[];
  /** 몇 번째 차례인지. 띄우지 못한 차례도 셉니다. */
  attempt: number;
  nextKey: number;
  /** 그룹을 고르는 동안 `true`. 새로 띄우지 않고 새 사진도 기다립니다. */
  isPaused: boolean;
}

function later(state: LoopState, ms: number, run: () => void) {
  const timer = setTimeout(() => {
    state.timers.delete(timer);
    run();
  }, ms);
  state.timers.add(timer);
}

function update(state: LoopState, next: ActivePop[]) {
  state.pops = next;
  state.deps.onChange(next);
}

function leave(state: LoopState, keys: Set<number>) {
  if (keys.size === 0) return;

  update(
    state,
    state.pops.map((pop) => (keys.has(pop.key) ? { ...pop, isLeaving: true } : pop)),
  );
  later(state, REACT_CONFIG.fadeMs, () =>
    update(
      state,
      state.pops.filter((pop) => !keys.has(pop.key)),
    ),
  );
}

function spawn(state: LoopState, plan: PlannedPop, slot: SlotPoint) {
  const key = state.nextKey++;
  const { box } = plan;
  const pop: ActivePop = {
    key,
    cardId: plan.cardId,
    reaction: plan.reaction,
    x: slot.x + box.x,
    y: slot.y + box.y,
    width: box.width,
    height: box.height,
    isLeaving: false,
  };

  update(state, [...state.pops, pop]);
  later(state, REACT_CONFIG.lifeMs, () => leave(state, new Set([key])));
}

function tryPop(
  state: LoopState,
  measurement: BoardMeasurement,
  stage: ReactionStage,
  only?: string,
) {
  const popping = new Set(state.pops.map((pop) => pop.cardId));
  const cards = state.deps
    .getCards()
    .filter((card) => (only ? card.id === only : !popping.has(card.id)))
    .filter((card) => card.reactions.length > 0)
    .filter((card) => isCardVisible(cardRect(card.slot, measurement), measurement.region));
  state.attempt += 1;
  const plan = pickNextPop({
    candidates: cards.map((card) => ({ ...card, rect: cardRect(card.slot, measurement) })),
    stage,
    attempt: state.attempt,
    nameChips: state.deps.getPhotoSlots().map(nameChipOf),
    scale: measurement.scale,
    region: measurement.region,
    random: state.deps.random,
  });
  const slot = plan && cards.find((card) => card.id === plan.cardId)?.slot;
  if (plan && slot) spawn(state, plan, slot);

  return plan !== null;
}

function schedule(state: LoopState, ms: number) {
  clearTimeout(state.tickTimer);
  if (state.isPaused) return;

  state.tickTimer = setTimeout(() => tick(state), ms);
}

/** 다음 뿅까지 기다리되, 배율이 바뀐 것을 늦어도 이 간격 안에 알아채도록 그사이에도 봅니다. */
function scheduleSpawn(state: LoopState, delayMs: number) {
  state.nextSpawnAt = Date.now() + delayMs;
  schedule(state, Math.min(delayMs, REACT_CONFIG.idlePollMs));
}

function tick(state: LoopState) {
  const measurement = state.deps.measure();
  if (!measurement) return schedule(state, REACT_CONFIG.idlePollMs);

  const stage = reactionStage(measurement.zoom);
  const disallowed = state.pops.filter((pop) => !isAllowed(pop, stage));
  leave(state, new Set(disallowed.map((pop) => pop.key)));

  const waitMs = state.nextSpawnAt - Date.now();
  if (waitMs > 0) return schedule(state, Math.min(waitMs, REACT_CONFIG.idlePollMs));

  const visibleCount = state.deps
    .getPhotoSlots()
    .filter((slot) => isCardVisible(cardRect(slot, measurement), measurement.region)).length;
  const max = maxConcurrent(visibleCount);
  if (stage === 'none' || max === 0) return schedule(state, REACT_CONFIG.idlePollMs);
  if (state.pops.filter((pop) => !pop.isLeaving).length >= max) {
    return schedule(state, REACT_CONFIG.waitPollMs);
  }

  const hasPopped = tryPop(state, measurement, stage);
  if (hasPopped) return scheduleSpawn(state, nextGapMs(max, state.deps.random));

  schedule(state, REACT_CONFIG.idlePollMs);
}

function arrive(state: LoopState, cardId: string) {
  if (state.isPaused) return;

  clearTimeout(state.tickTimer);
  leaveAll(state);
  later(state, REACT_CONFIG.arrival.firstPopMs, () => {
    if (state.isPaused) return;

    const measurement = state.deps.measure();
    const stage = measurement ? reactionStage(measurement.zoom) : 'none';
    if (measurement && stage !== 'none') tryPop(state, measurement, stage, cardId);
  });
  scheduleSpawn(state, REACT_CONFIG.arrival.resumeMs);
}

function leaveAll(state: LoopState) {
  leave(state, new Set(state.pops.map((pop) => pop.key)));
}

function setPaused(state: LoopState, isPaused: boolean) {
  if (state.isPaused === isPaused) return;

  state.isPaused = isPaused;
  if (!isPaused) {
    scheduleSpawn(state, REACT_CONFIG.firstMs);
    return;
  }

  clearTimeout(state.tickTimer);
  leaveAll(state);
}

/**
 * @description 반응 뿅을 정해진 간격으로 띄우고 지우는 시계를 만듭니다.
 *
 * @remarks
 * React와 DOM을 모르고, 재는 일과 카드 목록은 `deps`로 받습니다. 늦어도 0.5초마다 배율 단계에서 안 되는 뿅을 지우고, 정해진 간격이 지나면 하나를 띄우며, 꽉 찼으면 짧게, 띄울 곳이 없으면 길게 기다립니다. `stop`을 부르기 전까지 타이머가 돕니다.
 * @returns 첫 차례를 `delayMs` 뒤 시작하는 `start`, 새 사진이 오면 부르는 `arrive`, 카드 자리가 바뀌면 부르는 `clear`, 떠 있던 것을 내보내고 쉬었다 다시 시작하는 `setPaused`, 모두 멈추는 `stop`
 * @internal
 */
export function createReactionLoop(deps: LoopDeps) {
  const state: LoopState = {
    deps,
    timers: new Set(),
    tickTimer: undefined,
    nextSpawnAt: 0,
    pops: [],
    attempt: 0,
    nextKey: 0,
    isPaused: false,
  };

  return {
    start: (delayMs: number) => scheduleSpawn(state, delayMs),
    arrive: (cardId: string) => arrive(state, cardId),
    /** 카드 자리가 바뀌면 떠 있던 뿅을 내보냅니다. 뿅은 띄울 때의 자리에 그려져 옛 자리에 남기 때문입니다. */
    clear: () => leaveAll(state),
    setPaused: (isPaused: boolean) => setPaused(state, isPaused),
    stop: () => {
      clearTimeout(state.tickTimer);
      state.timers.forEach((timer) => clearTimeout(timer));
      state.timers.clear();
    },
  };
}
