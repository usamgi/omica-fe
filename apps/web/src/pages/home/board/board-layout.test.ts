import { describe, expect, it } from 'vitest';

import {
  BOARD_HEIGHT,
  BOARD_SLOTS,
  BOARD_WIDTH,
  boardRange,
  CARD_HEIGHT,
  CARD_WIDTH,
  CENTER_X,
  CENTER_Y,
  INVITE_SLOT,
  placeFriendPhotos,
  ROW_STEP,
} from './board-layout';

/** 벌집에서 옆 칸까지의 가장 먼 거리입니다. 바로 위아래 칸이 행 간격만큼 떨어져 가장 멉니다. */
const NEIGHBOR_DISTANCE = ROW_STEP;

describe('BOARD_SLOTS', () => {
  it('시안의 프레임 보드 크기와 내 칸 자리를 따른다', () => {
    expect([BOARD_WIDTH, BOARD_HEIGHT]).toEqual([1414, 1864]);
    expect(BOARD_SLOTS[0]).toMatchObject({ ring: 0, x: 632, y: 832 });
  });

  it('61칸이고 고리마다 1, 6, 12, 18, 24칸이다', () => {
    const perRing = [0, 1, 2, 3, 4].map(
      (ring) => BOARD_SLOTS.filter((slot) => slot.ring === ring).length,
    );

    expect(BOARD_SLOTS).toHaveLength(61);
    expect(perRing).toEqual([1, 6, 12, 18, 24]);
  });

  it('칸끼리 겹치지 않고 모두 프레임 보드 안에 있다', () => {
    const positions = new Set(BOARD_SLOTS.map(({ x, y }) => `${x},${y}`));

    expect(positions.size).toBe(61);
    for (const { x, y } of BOARD_SLOTS) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + CARD_WIDTH).toBeLessThanOrEqual(BOARD_WIDTH);
      expect(y + CARD_HEIGHT).toBeLessThanOrEqual(BOARD_HEIGHT);
    }
  });

  it('같은 고리에서 번호 순서대로 이어진 칸은 늘 옆 칸이다', () => {
    for (let index = 2; index < BOARD_SLOTS.length; index += 1) {
      const previous = BOARD_SLOTS[index - 1];
      const current = BOARD_SLOTS[index];
      if (previous.ring !== current.ring) continue;

      expect(Math.hypot(current.x - previous.x, current.y - previous.y)).toBeLessThanOrEqual(
        NEIGHBOR_DISTANCE,
      );
    }
  });

  it('프로토타입과 같이 첫 고리는 왼쪽 아래에서 시작해 반시계로 돈다', () => {
    const firstRing = BOARD_SLOTS.filter((slot) => slot.ring === 1).map(({ x, y }) => [
      x - CENTER_X,
      y - CENTER_Y,
    ]);

    expect(firstRing).toEqual([
      [-158, 104],
      [0, 208],
      [158, 104],
      [158, -104],
      [0, -208],
      [-158, -104],
    ]);
  });

  it('번호는 순서와 같다', () => {
    expect(BOARD_SLOTS.map(({ index }) => index)).toEqual(BOARD_SLOTS.map((_, order) => order));
  });

  it('프로토타입과 같이 둘째 고리는 내 칸 오른쪽 바깥 칸에서, 더 바깥 고리는 왼쪽에서 시작한다', () => {
    const firstOf = (ring: number) => BOARD_SLOTS.find((slot) => slot.ring === ring);
    const starts = [2, 3, 4].map((ring) => {
      const slot = firstOf(ring);
      return slot ? [slot.x - CENTER_X, slot.y - CENTER_Y] : null;
    });

    expect(starts).toEqual([
      [316, 0],
      [-474, -104],
      [-632, 0],
    ]);
  });

  it('친구 초대 자리는 내 칸 바로 위다', () => {
    expect(INVITE_SLOT).toMatchObject({ ring: 1, x: CENTER_X, y: CENTER_Y - ROW_STEP });
  });
});

describe('placeFriendPhotos', () => {
  it('친구 사진이 5장보다 적으면 초대 칸을 비워 두고 그 자리를 건너뛴다', () => {
    const { friendSlots, hasInvite } = placeFriendPhotos(4);

    expect(hasInvite).toBe(true);
    expect(friendSlots).toHaveLength(4);
    expect(friendSlots).not.toContain(INVITE_SLOT);
  });

  it('5장부터는 초대 칸 없이 1번 칸부터 채운다', () => {
    const { friendSlots, hasInvite } = placeFriendPhotos(6);

    expect(hasInvite).toBe(false);
    expect(friendSlots.map(({ index }) => index)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(friendSlots).toContain(INVITE_SLOT);
  });

  it('60장을 넘으면 60장까지만 자리를 준다', () => {
    expect(placeFriendPhotos(75).friendSlots).toHaveLength(60);
  });

  it('사진이 없으면 자리도 없고 초대 칸이 보인다', () => {
    expect(placeFriendPhotos(0)).toEqual({ friendSlots: [], hasInvite: true });
  });
});

describe('boardRange', () => {
  it('마지막 친구 사진이 있는 고리까지만 그린다', () => {
    const radii = [0, 1, 6, 7, 18, 19, 36, 37, 60].map((count) => boardRange(count).radius);

    expect(radii).toEqual([1, 1, 1, 2, 2, 3, 3, 4, 4]);
  });

  it('60장을 넘어도 마지막 고리까지다', () => {
    expect(boardRange(75).radius).toBe(4);
  });

  it('친구 사진이 없을 때만 초대 칸만 있는 것으로 본다', () => {
    expect(boardRange(0).isInviteOnly).toBe(true);
    expect(boardRange(1).isInviteOnly).toBe(false);
  });

  it('둘째 고리를 여는 사진은 오른쪽, 셋째 고리를 여는 사진은 왼쪽에 있다', () => {
    expect(boardRange(7).lastSide).toBe('right');
    expect(boardRange(19).lastSide).toBe('left');
  });
});
