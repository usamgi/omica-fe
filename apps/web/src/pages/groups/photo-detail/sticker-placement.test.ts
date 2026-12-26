import { describe, expect, it } from 'vitest';

import {
  clampToPhoto,
  clientToPhoto,
  clientToPhotoPoint,
  findFreeSpot,
  moveOutOf,
  type PhotoRect,
} from './sticker-placement';

describe('clampToPhoto', () => {
  it('사진 안쪽 범위의 자리는 그대로 둔다', () => {
    expect(clampToPhoto({ x: 20, y: 473 })).toEqual({ x: 20, y: 473 });
  });

  it('가장자리 20px 밖으로 나간 자리는 안쪽으로 당긴다', () => {
    expect(clampToPhoto({ x: 5, y: 490 })).toEqual({ x: 20, y: 473 });
    expect(clampToPhoto({ x: 400, y: -10 })).toEqual({ x: 350, y: 20 });
  });
});

describe('findFreeSpot', () => {
  it('놓은 자리가 비었으면 그대로 붙는다', () => {
    expect(findFreeSpot({ x: 185, y: 240 }, [{ x: 185, y: 266 }])).toEqual({ x: 185, y: 240 });
  });

  it('26px 안에 다른 이모티콘이 있으면 반지름 26 고리의 맨 위부터 빈 곳을 찾는다', () => {
    const spot = findFreeSpot({ x: 185, y: 240 }, [{ x: 185, y: 240 }]);

    expect(spot.x).toBeCloseTo(185);
    expect(spot.y).toBeCloseTo(214);
  });

  it('맨 위가 차 있으면 시계 방향으로 다음 방향을 본다', () => {
    const spot = findFreeSpot({ x: 185, y: 240 }, [
      { x: 185, y: 240 },
      // 맨 위 후보(185, 214)만 막고 오른쪽 위 후보는 비워 둔다
      { x: 180, y: 200 },
    ]);

    expect(spot.x).toBeCloseTo(185 + 26 * Math.SQRT1_2);
    expect(spot.y).toBeCloseTo(240 - 26 * Math.SQRT1_2);
  });

  it('사진 밖에 놓으면 안쪽으로 당긴 자리를 기준으로 찾는다', () => {
    expect(findFreeSpot({ x: -30, y: 600 }, [])).toEqual({ x: 20, y: 473 });
  });

  it('찾을 수 있는 자리가 모두 찼으면 놓은 자리에 겹쳐 붙는다', () => {
    const everywhere = Array.from({ length: 38 * 50 }, (_, i) => ({
      x: (i % 38) * 10,
      y: Math.floor(i / 38) * 10,
    }));

    expect(findFreeSpot({ x: 145, y: 210 }, everywhere)).toEqual({ x: 145, y: 210 });
  });
});

/** 사진 아래 가운데의 짧은 한마디 칩. 이모티콘은 둘레 17px까지 막혀 x 128~242, y 412 아래로는 붙지 않는다 */
const SHORT_CAPTION: PhotoRect = { left: 145, top: 429, right: 225, bottom: 477 };

describe('moveOutOf', () => {
  it('막힌 자리 밖이면 그대로 둔다', () => {
    expect(moveOutOf({ x: 185, y: 300 }, SHORT_CAPTION)).toEqual({ x: 185, y: 300 });
    expect(moveOutOf({ x: 100, y: 450 }, SHORT_CAPTION)).toEqual({ x: 100, y: 450 });
  });

  it('칩 가운데에 놓으면 가장 가까운 칩 위로 밀어낸다', () => {
    expect(moveOutOf({ x: 185, y: 453 }, SHORT_CAPTION)).toEqual({ x: 185, y: 412 });
  });

  it('칩 끝에 가깝게 놓으면 그 옆으로 밀어낸다', () => {
    expect(moveOutOf({ x: 150, y: 460 }, SHORT_CAPTION)).toEqual({ x: 128, y: 460 });
    expect(moveOutOf({ x: 220, y: 460 }, SHORT_CAPTION)).toEqual({ x: 242, y: 460 });
  });

  it('칩이 사진 폭을 다 차지하면 옆은 사진 밖이라 위로만 밀어낸다', () => {
    const wide: PhotoRect = { left: 1, top: 429, right: 369, bottom: 477 };

    expect(moveOutOf({ x: 30, y: 460 }, wide)).toEqual({ x: 30, y: 412 });
  });

  it('막힌 자리가 없으면 그대로 둔다', () => {
    expect(moveOutOf({ x: 185, y: 453 }, null)).toEqual({ x: 185, y: 453 });
  });
});

describe('findFreeSpot의 막힌 자리', () => {
  it('칩 위에 놓으면 칩 밖으로 밀어낸 자리에 붙는다', () => {
    expect(findFreeSpot({ x: 185, y: 453 }, [], SHORT_CAPTION)).toEqual({ x: 185, y: 412 });
  });

  it('밀어낸 자리가 차 있으면 막힌 자리를 건너뛰고 빈 곳을 찾는다', () => {
    expect(findFreeSpot({ x: 185, y: 453 }, [{ x: 185, y: 412 }], SHORT_CAPTION)).toEqual({
      x: 185,
      y: 386,
    });
  });

  it('칩 근처에서 비켜 붙을 때도 칩 쪽 방향은 건너뛴다', () => {
    // 위, 오른쪽위, 오른쪽이 차 있어 다음 차례인 오른쪽아래, 아래, 왼쪽아래는 칩에 걸린다
    const others = [
      { x: 185, y: 405 },
      { x: 185, y: 379 },
      { x: 211, y: 405 },
    ];

    expect(findFreeSpot({ x: 185, y: 405 }, others, SHORT_CAPTION)).toEqual({ x: 159, y: 405 });
  });
});

describe('clientToPhotoPoint', () => {
  const card = { left: 16, top: 134, width: 370, height: 493 };

  it('카드 안에서 뗀 자리를 사진 px로 바꾼다', () => {
    expect(clientToPhotoPoint({ x: 201, y: 374 }, card)).toEqual({ x: 185, y: 240 });
  });

  it('카드 폭이 시안과 달라도 시안 px로 맞춘다', () => {
    const smallCard = { left: 0, top: 0, width: 185, height: 246.5 };

    expect(clientToPhotoPoint({ x: 92.5, y: 123.25 }, smallCard)).toEqual({ x: 185, y: 246.5 });
  });

  it('카드 밖에서 떼면 null이다', () => {
    expect(clientToPhotoPoint({ x: 10, y: 300 }, card)).toBeNull();
    expect(clientToPhotoPoint({ x: 200, y: 700 }, card)).toBeNull();
  });
});

describe('clientToPhoto', () => {
  it('카드 밖의 자리도 잘라 내지 않고 사진 px로 바꾼다', () => {
    const card = { left: 16, top: 134, width: 370, height: 493 };

    expect(clientToPhoto({ x: 6, y: 700 }, card)).toEqual({ x: -10, y: 566 });
  });
});
