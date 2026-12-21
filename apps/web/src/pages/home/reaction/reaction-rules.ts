import type { BoardReaction } from '@/pages/home/home-types';

import { type CircleArea, REACT_CONFIG, type RectArea } from './react-config';

/** 사각형. 화면 위면 CSS px, 프레임 보드 위면 시안 px입니다. */
export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** 지금 화면에서 뿅과 카드가 보일 수 있는 곳 */
export interface ViewRegion {
  /** 보이는 화면. 아래는 탭 바 위까지입니다. */
  screen: Rect;
  /** 펼친 단어 카드. 접혀 있으면 `null`이고, 이 안에 통째로 들어간 카드는 안 보이는 것으로 셉니다. */
  wordCard: Rect | null;
  /** 판 위에 덮인 것(위쪽 칩, 단어 카드나 접힌 칩, 탭 바) */
  obstacles: Rect[];
}

/** 배율에 따라 뜨는 종류. 줄일수록 한마디부터 사라집니다. */
export type ReactionStage = 'none' | 'emoji' | 'all';

/** 0 이상 1 미만의 난수를 돌려줍니다. 테스트에서 고정하려고 받습니다. */
export type Random = () => number;

/** 카드 왼쪽 위에서 잰 뿅의 자리와 크기. 단위는 시안 px입니다. */
export interface LocalBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

const overlap = (a0: number, a1: number, b0: number, b1: number) =>
  Math.max(0, Math.min(a1, b1) - Math.max(a0, b0));

function clip(box: Rect, screen: Rect): Rect | null {
  const clipped = {
    left: Math.max(box.left, screen.left),
    top: Math.max(box.top, screen.top),
    right: Math.min(box.right, screen.right),
    bottom: Math.min(box.bottom, screen.bottom),
  };

  return clipped.left < clipped.right && clipped.top < clipped.bottom ? clipped : null;
}

const contains = (outer: Rect, inner: Rect) =>
  outer.left <= inner.left &&
  outer.top <= inner.top &&
  outer.right >= inner.right &&
  outer.bottom >= inner.bottom;

/**
 * @description 카드가 화면에 일부라도 보이는지. 펼친 단어 카드에 통째로 가려진 카드는 안 보이는 것으로 셉니다.
 * @internal
 */
export function isCardVisible(card: Rect, region: ViewRegion) {
  const shown = clip(card, region.screen);

  return shown !== null && !(region.wordCard && contains(region.wordCard, shown));
}

/**
 * @description 뿅이 일부라도 보이는지. 화면 안에 걸친 넓이에서 덮인 것에 가려진 넓이를 빼 0보다 크면 보입니다.
 * @internal
 */
export function isPopVisible(pop: Rect, region: ViewRegion) {
  const shown = clip(pop, region.screen);
  if (!shown) return false;

  const area = (shown.right - shown.left) * (shown.bottom - shown.top);
  const covered = region.obstacles.reduce(
    (sum, cover) =>
      sum +
      overlap(shown.left, shown.right, cover.left, cover.right) *
        overlap(shown.top, shown.bottom, cover.top, cover.bottom),
    0,
  );

  return area - covered > 0;
}

/**
 * @description 배율에 따라 뜰 수 있는 종류
 * @internal
 */
export function reactionStage(zoom: number): ReactionStage {
  if (zoom < REACT_CONFIG.hiddenBelowZoom) return 'none';
  if (zoom < REACT_CONFIG.emojiOnlyBelowZoom) return 'emoji';

  return 'all';
}

/**
 * @description 동시에 떠 있을 수 있는 최대 개수. 보이는 카드가 없으면 0입니다.
 * @internal
 */
export function maxConcurrent(visibleCardCount: number) {
  if (visibleCardCount === 0) return 0;

  return Math.max(REACT_CONFIG.minConcurrent, Math.round(visibleCardCount * REACT_CONFIG.ratio));
}

/**
 * @description 다음 뿅까지 기다릴 시간
 * @internal
 */
export function nextGapMs(maxCount: number, random: Random) {
  const { min, max } = REACT_CONFIG.gapMultiplier;

  return (REACT_CONFIG.lifeMs / Math.max(1, maxCount)) * (min + random() * (max - min));
}

/**
 * @description 이번 차례에 찾아볼 종류의 순서. 이모지 두 번에 한마디 한 번입니다.
 *
 * @remarks
 * 먼저 찾는 종류가 어느 카드에도 없으면 다음 종류를 찾습니다. 띄우지 못한 차례도 세야, 띄울 곳이 없던 차례 뒤에도 한마디 순서가 밀리지 않습니다.
 * @param attempt 몇 번째 차례인지(1부터)
 * @internal
 */
export function kindOrder(attempt: number, stage: ReactionStage): BoardReaction['kind'][] {
  if (stage !== 'all') return ['emoji'];

  return attempt % (REACT_CONFIG.emojiPerComment + 1) === 0
    ? ['comment', 'emoji']
    : ['emoji', 'comment'];
}

/**
 * @description 한마디를 뿅에 보일 글자로 바꿉니다.
 *
 * @remarks
 * 서버가 코드 포인트 8개에서 자르고 잘렸는지는 알려 주지 않아, 8개 이상이면 잘린 것으로 보고 "…"를 붙입니다. 딱 8자인 한마디에도 붙는 것은 계획서의 "확인할 것"에 남겨 두었습니다.
 * @internal
 */
export function commentLabel(text: string) {
  const codePoints = Array.from(text);
  const { maxChars } = REACT_CONFIG.comment;

  return codePoints.length >= maxChars ? `${codePoints.slice(0, maxChars).join('')}…` : text;
}

/**
 * @description 한마디 말풍선의 폭. 그리기 전에 자리를 정해야 해서 글자 수로 어림합니다.
 * @internal
 */
export function commentWidth(label: string) {
  const { paddingX, charWidth, maxWidth } = REACT_CONFIG.comment;

  return Math.min(maxWidth, paddingX * 2 + Array.from(label).length * charWidth);
}

function spotsInCircle(area: CircleArea, size: { width: number; height: number }) {
  const reach = (area.diameter - size.width) / 2;
  const spots: LocalBox[] = [];
  for (let dx = -Math.floor(reach); dx <= reach; dx += 1) {
    for (let dy = -Math.floor(reach); dy <= reach; dy += 1) {
      if (dx * dx + dy * dy > reach * reach) continue;

      spots.push({
        x: area.centerX + dx - size.width / 2,
        y: area.centerY + dy - size.height / 2,
        ...size,
      });
    }
  }

  return spots;
}

function spotsInRect(area: RectArea, size: { width: number; height: number }) {
  const spots: LocalBox[] = [];
  for (let x = area.left; x <= area.right - size.width; x += 1) {
    for (let y = area.top; y <= area.bottom - size.height; y += 1) spots.push({ x, y, ...size });
  }

  return spots;
}

/**
 * @description 영역 안에서 뿅이 통째로 들어가는 자리를 1px 간격으로 모두 돌려줍니다. 무작위 한 자리만 보면 화면 가장자리 카드에서 띄울 수 있는데도 놓칩니다.
 * @internal
 */
export function spotsInArea(area: CircleArea | RectArea, size: { width: number; height: number }) {
  return area.shape === 'circle' ? spotsInCircle(area, size) : spotsInRect(area, size);
}

/** 뿅을 띄울 후보 카드 */
export interface PopCandidate {
  id: string;
  /** 화면 위 카드 자리 */
  rect: Rect;
  /** 프레임 보드 위 카드 왼쪽 위(시안 px) */
  slot: { x: number; y: number };
  reactions: readonly BoardReaction[];
}

/** 이번에 띄울 뿅 */
export interface PlannedPop {
  cardId: string;
  reaction: BoardReaction;
  /** 카드 왼쪽 위에서 잰 자리(시안 px) */
  box: LocalBox;
}

interface PickOptions {
  candidates: readonly PopCandidate[];
  stage: ReactionStage;
  /** 몇 번째 차례인지(1부터) */
  attempt: number;
  /** 시안 px 하나가 화면에서 차지하는 CSS px */
  scale: number;
  region: ViewRegion;
  /** 가리면 안 되는 이름 칩들. 프레임 보드 위 시안 px입니다. */
  nameChips: readonly Rect[];
  random: Random;
}

function shuffled<Item>(items: readonly Item[], random: Random) {
  return items
    .map((item) => ({ item, order: random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}

const pickOne = <Item>(items: readonly Item[], random: Random) =>
  items[Math.floor(random() * items.length)];

function popSize(reaction: BoardReaction, random: Random) {
  if (reaction.kind === 'comment') {
    return {
      width: commentWidth(commentLabel(reaction.text)),
      height: REACT_CONFIG.comment.height,
    };
  }

  const { min, max } = REACT_CONFIG.emojiSize;
  const size = Math.round(min + random() * (max - min));

  return { width: size, height: size };
}

function toScreen(card: PopCandidate, box: Rect, scale: number): Rect {
  return {
    left: card.rect.left + box.left * scale,
    top: card.rect.top + box.top * scale,
    right: card.rect.left + box.right * scale,
    bottom: card.rect.top + box.bottom * scale,
  };
}

function areaBounds(area: CircleArea | RectArea): Rect {
  if (area.shape === 'rect') return area;

  const radius = area.diameter / 2;

  return {
    left: area.centerX - radius,
    top: area.centerY - radius,
    right: area.centerX + radius,
    bottom: area.centerY + radius,
  };
}

/** 화면 검사를 먼저 해, 화면 밖 자리에서는 이름 칩을 하나하나 보지 않습니다. */
function isGoodSpot(card: PopCandidate, box: LocalBox, options: PickOptions) {
  const { scale, region, nameChips } = options;
  const local = { left: box.x, top: box.y, right: box.x + box.width, bottom: box.y + box.height };
  if (!isPopVisible(toScreen(card, local, scale), region)) return false;

  const onBoard: Rect = {
    left: card.slot.x + box.x,
    top: card.slot.y + box.y,
    right: card.slot.x + box.x + box.width,
    bottom: card.slot.y + box.y + box.height,
  };
  return !nameChips.some(
    (chip) =>
      overlap(onBoard.left, onBoard.right, chip.left, chip.right) > 0 &&
      overlap(onBoard.top, onBoard.bottom, chip.top, chip.bottom) > 0,
  );
}

function placeOnCard(card: PopCandidate, reaction: BoardReaction, options: PickOptions) {
  const areas: readonly (CircleArea | RectArea)[] =
    reaction.kind === 'emoji' ? REACT_CONFIG.emojiAreas : REACT_CONFIG.commentAreas;
  const size = popSize(reaction, options.random);

  for (const area of shuffled(areas, options.random)) {
    const isAreaShown = isPopVisible(
      toScreen(card, areaBounds(area), options.scale),
      options.region,
    );
    if (!isAreaShown) continue;

    const good = spotsInArea(area, size).filter((box) => isGoodSpot(card, box, options));
    if (good.length > 0) return pickOne(good, options.random);
  }

  return null;
}

/**
 * @description 다음에 띄울 뿅을 고릅니다.
 *
 * @remarks
 * 이번 차례의 종류를 모든 후보 카드에서 무작위 순서로 먼저 찾고, 어디에도 없으면 다음 종류를 찾습니다. 카드마다 영역 안에서 일부라도 보이고 이름 칩을 가리지 않는 자리 중 하나를 고르고, 없으면 다른 영역, 다음 카드로 넘어갑니다.
 * @returns 띄울 뿅. 띄울 곳이 없으면 `null`
 * @internal
 */
export function pickNextPop(options: PickOptions): PlannedPop | null {
  const cards = shuffled(options.candidates, options.random);

  for (const kind of kindOrder(options.attempt, options.stage)) {
    for (const card of cards) {
      const matching = card.reactions.filter((reaction) => reaction.kind === kind);
      if (matching.length === 0) continue;

      const reaction = pickOne(matching, options.random);
      const box = placeOnCard(card, reaction, options);
      if (box) return { cardId: card.id, reaction, box };
    }
  }

  return null;
}
