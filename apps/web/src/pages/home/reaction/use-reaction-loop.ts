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

/** 카드의 순서와 자리. 지운 사진이 사라진 뒤에는 순서가 같아도 자리가 당겨집니다. */
const placementOf = (cards: readonly LoopCard[]) =>
  cards.map(({ id, slot }) => `${id}:${slot.x}:${slot.y}`).join();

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

/**
 * @description 탭 바의 원래 자리 위쪽 끝을 돌려줍니다.
 *
 * @remarks
 * 탭 바는 보드를 끄는 동안 `visibility: hidden`으로 숨습니다. 숨은 사이에 뜬 뿅이 손을 뗀 뒤 돌아온 탭 바에 가려지지 않도록, 숨어 있어도 탭 바 자리를 뺍니다. `offsetTop`은 인트로의 `transform`과 숨을 때의 `translate`를 무시하고, 탭 바가 `fixed`이고 홈은 스크롤되지 않아 화면 기준 위치와 같습니다.
 */
function tabBarTop() {
  const element = document.querySelector<HTMLElement>(TAB_BAR_SELECTOR);
  if (!element) return null;

  return element.offsetTop;
}

function viewRegion(screen: Element): ViewRegion {
  const screenRect = toRect(screen.getBoundingClientRect());
  const tabBarY = tabBarTop();
  const covers = [...document.querySelectorAll(COVER_SELECTOR)].map(shownRect);

  return {
    screen: {
      ...screenRect,
      bottom: tabBarY === null ? screenRect.bottom : Math.min(screenRect.bottom, tabBarY),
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
  /** 그룹을 고르는 동안 `true`. 떠 있던 뿅을 내보내고 새로 띄우지 않습니다. */
  isPaused: boolean;
}

/**
 * @description 반응 뿅 시계를 화면에 붙이고 떠 있는 뿅을 돌려줍니다.
 *
 * @remarks
 * 그리는 동안 카드가 바뀌어도 시계를 새로 만들지 않고 최신 목록을 읽습니다. 처음 그린 뒤 없던 친구 사진이 맨 앞에 오면 새 사진으로 보고 그 카드에 먼저 띄우고, 그 밖의 이유(지운 사진 등)로 순서나 자리가 바뀌면 옛 자리에 남은 뿅을 내보냅니다.
 * @returns 떠 있는 뿅 목록
 * @internal
 */
export function useReactionLoop({
  layerRef,
  cards,
  photoSlots,
  isAfterShot,
  isPaused,
}: ReactionLoopOptions) {
  const [pops, setPops] = useState<readonly ActivePop[]>([]);
  const latestRef = useRef({ cards, photoSlots });
  const knownIdsRef = useRef(new Set(cards.map(({ id }) => id)));
  const placementRef = useRef(placementOf(cards));
  const loopRef = useRef<ReturnType<typeof createReactionLoop> | null>(null);
  const [startDelayMs] = useState(isAfterShot ? REACT_CONFIG.afterShotMs : REACT_CONFIG.firstMs);

  useEffect(() => {
    latestRef.current = { cards, photoSlots };

    const placement = placementOf(cards);
    const newest = cards[0];
    if (newest && !knownIdsRef.current.has(newest.id)) loopRef.current?.arrive(newest.id);
    else if (placement !== placementRef.current) loopRef.current?.clear();

    placementRef.current = placement;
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

  useEffect(() => {
    loopRef.current?.setPaused(isPaused);
  }, [isPaused]);

  return pops;
}
