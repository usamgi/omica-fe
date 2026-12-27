import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { BoardReaction } from '@/pages/home/home-types';

import {
  type ActivePop,
  type BoardMeasurement,
  createReactionLoop,
  type LoopCard,
} from './reaction-loop';

const EMOJI: BoardReaction = { kind: 'emoji', emoji: '😍', groupId: 'g-1' };
const COMMENT: BoardReaction = { kind: 'comment', text: '뭐야', groupId: 'g-1' };

/** 1배, 화면 402×874에 칸 넷이 보이는 프레임 보드. 동시 최대는 1개입니다. */
function measurement(zoom = 1): BoardMeasurement {
  return {
    zoom,
    scale: zoom,
    origin: { left: 0, top: 0 },
    region: {
      screen: { left: 0, top: 0, right: 402, bottom: 874 },
      wordCard: null,
      obstacles: [],
    },
  };
}

const CARDS: LoopCard[] = [
  { id: 'a', slot: { x: 20, y: 100 }, reactions: [EMOJI, COMMENT] },
  { id: 'b', slot: { x: 200, y: 100 }, reactions: [EMOJI] },
  { id: 'c', slot: { x: 20, y: 400 }, reactions: [] },
];

function startLoop(zoom: { current: number } = { current: 1 }, random = () => 0.5) {
  let pops: readonly ActivePop[] = [];
  const loop = createReactionLoop({
    measure: () => measurement(zoom.current),
    getCards: () => CARDS,
    getPhotoSlots: () => [...CARDS.map(({ slot }) => slot), { x: 200, y: 400 }],
    random,
    onChange: (next) => {
      pops = next;
    },
  });

  return { loop, zoom, current: () => pops };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('createReactionLoop', () => {
  it('시작한 뒤 첫 차례에 반응 있는 카드에 하나 띄운다', () => {
    const { loop, current } = startLoop();

    loop.start(300);
    vi.advanceTimersByTime(299);
    expect(current()).toHaveLength(0);

    vi.advanceTimersByTime(1);
    expect(current()).toHaveLength(1);
    expect(['a', 'b']).toContain(current()[0].cardId);
    loop.stop();
  });

  it('오래 돌아도 동시에 떠 있는 뿅이 최대 개수를 넘지 않는다', () => {
    const { loop, current } = startLoop({ current: 1 }, () => 0);
    let mostActive = 0;

    loop.start(0);
    for (let elapsed = 0; elapsed < 20_000; elapsed += 50) {
      vi.advanceTimersByTime(50);
      mostActive = Math.max(mostActive, current().filter((pop) => !pop.isLeaving).length);
    }

    expect(mostActive).toBe(1);
    loop.stop();
  });

  it('보인 뒤 2.6초에 사라지기 시작하고 0.32초 뒤 빠진다', () => {
    const { loop, current } = startLoop();

    loop.start(0);
    vi.advanceTimersByTime(0);
    const { key } = current()[0];
    const find = () => current().find((pop) => pop.key === key);

    vi.advanceTimersByTime(2599);
    expect(find()?.isLeaving).toBe(false);

    vi.advanceTimersByTime(1);
    expect(find()?.isLeaving).toBe(true);

    vi.advanceTimersByTime(320);
    expect(find()).toBeUndefined();
    loop.stop();
  });

  it('0.6배 아래로 줄이면 떠 있던 것을 지우고 새로 띄우지 않는다', () => {
    const { loop, zoom, current } = startLoop();

    loop.start(0);
    vi.advanceTimersByTime(0);
    expect(current()).toHaveLength(1);

    zoom.current = 0.5;
    vi.advanceTimersByTime(500);
    expect(current().every((pop) => pop.isLeaving)).toBe(true);

    vi.advanceTimersByTime(5000);
    expect(current()).toHaveLength(0);
    loop.stop();
  });

  it('새 사진이 오면 떠 있던 것을 지우고 0.55초 뒤 새 카드에 먼저 띄운다', () => {
    const { loop, current } = startLoop();

    loop.start(0);
    vi.advanceTimersByTime(0);
    loop.arrive('b');
    expect(current().every((pop) => pop.isLeaving)).toBe(true);

    vi.advanceTimersByTime(550);
    expect(
      current()
        .filter((pop) => !pop.isLeaving)
        .map((pop) => pop.cardId),
    ).toEqual(['b']);
    loop.stop();
  });

  it('멈추면 더 띄우지 않는다', () => {
    const { loop, current } = startLoop();

    loop.start(300);
    loop.stop();
    vi.advanceTimersByTime(10_000);

    expect(current()).toHaveLength(0);
  });

  it('카드 자리가 바뀌어 비우면 떠 있던 뿅이 모두 사라진다', () => {
    const { loop, current } = startLoop();

    loop.start(0);
    vi.advanceTimersByTime(0);
    loop.clear();
    expect(current().every((pop) => pop.isLeaving)).toBe(true);

    vi.advanceTimersByTime(320);
    expect(current()).toHaveLength(0);
    loop.stop();
  });

  it('화면 밖 카드에는 띄우지 않는다', () => {
    let pops: readonly ActivePop[] = [];
    const offScreen: LoopCard = { id: 'far', slot: { x: 2000, y: 100 }, reactions: [EMOJI] };
    const loop = createReactionLoop({
      measure: () => measurement(),
      getCards: () => [offScreen],
      getPhotoSlots: () => [CARDS[0].slot, offScreen.slot],
      random: () => 0.5,
      onChange: (next) => {
        pops = next;
      },
    });

    loop.start(0);
    vi.advanceTimersByTime(5000);

    expect(pops).toHaveLength(0);
    loop.stop();
  });

  it('쉬는 동안 떠 있던 것이 사라지고 새로 띄우지 않으며, 다시 시작하면 뜬다', () => {
    const { loop, current } = startLoop();
    loop.start(0);
    vi.advanceTimersByTime(0);
    expect(current()).toHaveLength(1);

    loop.setPaused(true);
    loop.arrive('b');
    vi.advanceTimersByTime(10_000);
    expect(current()).toHaveLength(0);

    loop.setPaused(false);
    vi.advanceTimersByTime(1_000);
    expect(current()).toHaveLength(1);
    loop.stop();
  });
});
