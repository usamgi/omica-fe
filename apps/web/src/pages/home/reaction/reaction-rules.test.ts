import { describe, expect, it } from 'vitest';

import type { BoardReaction } from '@/pages/home/home-types';

import {
  commentLabel,
  commentWidth,
  isCardVisible,
  isPopVisible,
  kindOrder,
  maxConcurrent,
  nextGapMs,
  pickNextPop,
  type PopCandidate,
  reactionStage,
  spotsInArea,
  type ViewRegion,
} from './reaction-rules';

const always = (value: number) => () => value;

const EMOJI: BoardReaction = { kind: 'emoji', emoji: '😍', groupId: 'g-1' };
const COMMENT: BoardReaction = { kind: 'comment', text: '뭐야?!', groupId: 'g-1' };

const SCREEN = { left: 0, top: 0, right: 402, bottom: 874 };
const REGION: ViewRegion = { screen: SCREEN, wordCard: null, obstacles: [] };

function card(id: string, left: number, top: number, reactions = [EMOJI, COMMENT]): PopCandidate {
  return {
    id,
    rect: { left, top, right: left + 150, bottom: top + 200 },
    slot: { x: left, y: top },
    reactions,
  };
}

describe('reactionStage', () => {
  it('0.6배 미만은 없고, 0.85배 미만은 이모지만, 그 위는 둘 다다', () => {
    expect(reactionStage(0.59)).toBe('none');
    expect(reactionStage(0.6)).toBe('emoji');
    expect(reactionStage(0.84)).toBe('emoji');
    expect(reactionStage(0.85)).toBe('all');
  });
});

describe('maxConcurrent', () => {
  it('보이는 카드의 25%를 반올림하고, 최소 1이다', () => {
    expect(maxConcurrent(15)).toBe(4);
    expect(maxConcurrent(36)).toBe(9);
    expect(maxConcurrent(2)).toBe(1);
  });

  it('보이는 카드가 없으면 0이다', () => {
    expect(maxConcurrent(0)).toBe(0);
  });
});

describe('nextGapMs', () => {
  it('2.6초를 최대 개수로 나눈 값의 1~2배다', () => {
    expect(nextGapMs(4, always(0))).toBe(650);
    expect(nextGapMs(4, always(0.999))).toBeCloseTo(1300, -1);
  });
});

describe('kindOrder', () => {
  it('둘 다 뜨는 배율에서는 세 번째 차례마다 한마디를 먼저 찾는다', () => {
    expect([1, 2, 3, 4, 5, 6].map((attempt) => kindOrder(attempt, 'all')[0])).toEqual([
      'emoji',
      'emoji',
      'comment',
      'emoji',
      'emoji',
      'comment',
    ]);
  });

  it('먼저 찾는 종류가 없을 때 찾을 다음 종류도 돌려준다', () => {
    expect(kindOrder(3, 'all')).toEqual(['comment', 'emoji']);
  });

  it('이모지만 뜨는 배율에서는 이모지만 찾는다', () => {
    expect(kindOrder(3, 'emoji')).toEqual(['emoji']);
  });
});

describe('commentLabel', () => {
  it('8자면 잘린 것으로 보고 "…"를 붙인다', () => {
    expect(commentLabel('여덟글자한마디!')).toBe('여덟글자한마디!…');
  });

  it('8자보다 짧으면 그대로다', () => {
    expect(commentLabel('일곱글자한마디')).toBe('일곱글자한마디');
  });

  it('이모지는 한 글자로 센다', () => {
    expect(commentLabel('😀😀😀')).toBe('😀😀😀');
  });
});

describe('commentWidth', () => {
  it('글자 수로 어림하고 127px을 넘지 않는다', () => {
    expect(commentWidth('뭐야')).toBe(52);
    expect(commentWidth('여덟글자한마디!…')).toBe(127);
  });
});

describe('spotsInArea', () => {
  it('원 영역의 자리는 모두 이모지가 원 안에 통째로 들어간다', () => {
    const area = { shape: 'circle', centerX: 35, centerY: 32.5, diameter: 63 } as const;

    const spots = spotsInArea(area, { width: 53, height: 53 });

    expect(spots.length).toBeGreaterThan(0);
    spots.forEach((box) => {
      const center = { x: box.x + 26.5, y: box.y + 26.5 };
      expect(Math.hypot(center.x - 35, center.y - 32.5)).toBeLessThanOrEqual(5);
    });
  });

  it('사각 영역의 자리를 1px 간격으로 모두 돌려준다', () => {
    const area = { shape: 'rect', left: 77, top: 83, right: 210, bottom: 172 } as const;

    const spots = spotsInArea(area, { width: 127, height: 40 });

    expect(spots).toHaveLength(7 * 50);
    expect(spots.every((box) => box.x + box.width <= 210 && box.y + box.height <= 172)).toBe(true);
  });
});

describe('isPopVisible', () => {
  it('화면 가장자리에 걸쳐 일부만 보여도 보인다', () => {
    expect(isPopVisible({ left: 390, top: 10, right: 450, bottom: 50 }, REGION)).toBe(true);
  });

  it('통째로 화면 밖이면 안 보인다', () => {
    expect(isPopVisible({ left: 410, top: 10, right: 450, bottom: 50 }, REGION)).toBe(false);
  });

  it('보이는 넓이가 덮인 것들에 모두 가려지면 안 보인다', () => {
    const covered = {
      ...REGION,
      obstacles: [
        { left: 0, top: 0, right: 30, bottom: 100 },
        { left: 30, top: 0, right: 60, bottom: 100 },
      ],
    };

    expect(isPopVisible({ left: 10, top: 10, right: 50, bottom: 50 }, covered)).toBe(false);
    expect(isPopVisible({ left: 10, top: 10, right: 70, bottom: 50 }, covered)).toBe(true);
  });
});

describe('isCardVisible', () => {
  it('펼친 단어 카드에 통째로 가려진 카드는 안 보인다', () => {
    const region = { ...REGION, wordCard: { left: 0, top: 0, right: 402, bottom: 300 } };

    expect(isCardVisible({ left: 100, top: 50, right: 250, bottom: 250 }, region)).toBe(false);
    expect(isCardVisible({ left: 100, top: 200, right: 250, bottom: 400 }, region)).toBe(true);
  });
});

describe('pickNextPop', () => {
  it('반응이 있는 카드에서 고른 종류의 반응과 자리를 고른다', () => {
    const pop = pickNextPop({
      candidates: [card('a', 100, 300)],
      stage: 'all',
      attempt: 3,
      nameChips: [],
      scale: 1,
      region: REGION,
      random: always(0.5),
    });

    expect(pop).toMatchObject({ cardId: 'a', reaction: COMMENT });
  });

  it('카드의 자리가 모두 화면 밖이면 다음 카드로 넘어간다', () => {
    const pop = pickNextPop({
      candidates: [card('off', 1000, 300), card('on', 100, 300)],
      stage: 'emoji',
      attempt: 1,
      nameChips: [],
      scale: 1,
      region: REGION,
      random: always(0),
    });

    expect(pop?.cardId).toBe('on');
  });

  it('띄울 곳이 없으면 null이다', () => {
    const pop = pickNextPop({
      candidates: [card('a', 100, 300, [])],
      stage: 'all',
      attempt: 1,
      nameChips: [],
      scale: 1,
      region: REGION,
      random: always(0),
    });

    expect(pop).toBeNull();
  });

  it('한마디 차례에는 모든 카드에서 한마디를 먼저 찾는다', () => {
    const pop = pickNextPop({
      candidates: [card('emoji-only', 20, 300, [EMOJI]), card('comment-only', 200, 300, [COMMENT])],
      stage: 'all',
      attempt: 3,
      scale: 1,
      region: REGION,
      nameChips: [],
      random: always(0),
    });

    expect(pop).toMatchObject({ cardId: 'comment-only', reaction: COMMENT });
  });

  it('이름 칩을 가리는 자리는 쓰지 않는다', () => {
    const everywhere = { left: -1000, top: -1000, right: 1000, bottom: 1000 };

    const pop = pickNextPop({
      candidates: [card('a', 100, 300)],
      stage: 'all',
      attempt: 1,
      scale: 1,
      region: REGION,
      nameChips: [everywhere],
      random: always(0),
    });

    expect(pop).toBeNull();
  });
});
