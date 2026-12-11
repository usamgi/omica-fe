import { type RefObject, useEffect, useRef, useState } from 'react';

import { BOARD_WIDTH } from '@/pages/home/board/board-layout';
import { DESIGN_WIDTH } from '@/pages/home/board/board-gesture';

import { REACT_CONFIG } from './react-config';
import {
  type ActivePop,
  type BoardMeasurement,
  createReactionLoop,
  type LoopCard,
  type SlotPoint,
} from './reaction-loop';
import type { Rect, ViewRegion } from './reaction-rules';

/** 다른 폴더의 컴포넌트라 인트로가 쓰는 표시로 찾습니다. */
const SCREEN_SELECTOR = '[data-intro="board"]';
const TAB_BAR_SELECTOR = '[data-intro="tab-bar"]';
const WORD_CARD_SELECTOR = '[data-intro="word-card"]';
/** 판 위에 덮인 것(위쪽 칩, 단어 카드, 접힌 칩)에 붙인 표시 */
const COVER_SELECTOR = '[data-board-cover]';

const toRect = ({ left, top, right, bottom }: DOMRect): Rect => ({ left, top, right, bottom });

/** 접힌 단어 카드처럼 `visibility: hidden`으로 숨긴 것은 덮인 것으로 치지 않습니다. */
function shownRect(element: Element | null) {
  if (!element || getComputedStyle(element).visibility === 'hidden') return null;

  return toRect(element.getBoundingClientRect());
}

function viewRegion(screen: Element): ViewRegion {
  const screenRect = toRect(screen.getBoundingClientRect());
  const tabBar = shownRect(document.querySelector(TAB_BAR_SELECTOR));
  const covers = [...document.querySelectorAll(COVER_SELECTOR)].map(shownRect);

  return {
    screen: {
      ...screenRect,
      bottom: tabBar ? Math.min(screenRect.bottom, tabBar.top) : screenRect.bottom,
    },
    wordCard: shownRect(document.querySelector(WORD_CARD_SELECTOR)),
    obstacles: covers.filter((cover) => cover !== null),
  };
}

/** 프레임 보드와 같은 크기로 깔린 `layer`를 재서 화면 위 자리와 배율을 구합니다. */
function measureBoard(layer: HTMLElement): BoardMeasurement | null {
  const screen = layer.closest(SCREEN_SELECTOR);
  const layerRect = layer.getBoundingClientRect();
  if (!screen || layerRect.width === 0) return null;

  const scale = layerRect.width / BOARD_WIDTH;
  const fitScale = Math.min(1, screen.getBoundingClientRect().width / DESIGN_WIDTH);

  return {
    zoom: scale / fitScale,
    scale,
    origin: { left: layerRect.left, top: layerRect.top },
    region: viewRegion(screen),
  };
}

interface ReactionLoopOptions {
  /** 프레임 보드와 같은 크기로 깔린 층 */
  layerRef: RefObject<HTMLElement | null>;
  cards: readonly LoopCard[];
  photoSlots: readonly SlotPoint[];
  /** 처음 그릴 때 이미 내 사진을 막 올린 뒤인지. 그러면 늦게 시작합니다. */
  isAfterShot: boolean;
}

/**
 * @description 반응 뿅 시계를 화면에 붙이고 떠 있는 뿅을 돌려줍니다.
 *
 * @remarks
 * 그리는 동안 카드가 바뀌어도 시계를 새로 만들지 않고 최신 목록을 읽습니다. 처음 그린 뒤 없던 친구 사진이 맨 앞에 오면 새 사진으로 보고 그 카드에 먼저 띄우고, 그 밖의 이유(지운 사진 등)로 순서가 바뀌면 옛 자리에 남은 뿅을 내보냅니다.
 * @returns 떠 있는 뿅 목록
 * @internal
 */
export function useReactionLoop({ layerRef, cards, photoSlots, isAfterShot }: ReactionLoopOptions) {
  const [pops, setPops] = useState<readonly ActivePop[]>([]);
  const latestRef = useRef({ cards, photoSlots });
  const knownIdsRef = useRef(new Set(cards.map(({ id }) => id)));
  const orderRef = useRef(cards.map(({ id }) => id).join());
  const loopRef = useRef<ReturnType<typeof createReactionLoop> | null>(null);
  const [startDelayMs] = useState(isAfterShot ? REACT_CONFIG.afterShotMs : REACT_CONFIG.firstMs);

  useEffect(() => {
    latestRef.current = { cards, photoSlots };

    const order = cards.map(({ id }) => id).join();
    const newest = cards[0];
    if (newest && !knownIdsRef.current.has(newest.id)) loopRef.current?.arrive(newest.id);
    else if (order !== orderRef.current) loopRef.current?.clear();

    orderRef.current = order;
    cards.forEach(({ id }) => knownIdsRef.current.add(id));
  }, [cards, photoSlots]);

  useEffect(() => {
    const loop = createReactionLoop({
      measure: () => (layerRef.current ? measureBoard(layerRef.current) : null),
      getCards: () => latestRef.current.cards,
      getPhotoSlots: () => latestRef.current.photoSlots,
      random: Math.random,
      onChange: setPops,
    });
    loopRef.current = loop;
    loop.start(startDelayMs);

    return () => {
      loop.stop();
      loopRef.current = null;
    };
  }, [layerRef, startDelayMs]);

  return pops;
}
