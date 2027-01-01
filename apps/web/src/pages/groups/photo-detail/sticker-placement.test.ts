import { describe, expect, it } from 'vitest';

import {
  clampToPhoto,
  clientToPhoto,
  clientToPhotoPoint,
  findFreeSpot,
  findStickerAt,
  moveOutOf,
  TAP_POINT,
  type PhotoPoint,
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
  it('다른 이모티콘과 44px 떨어진 자리는 비었으므로 그대로 붙는다', () => {
    expect(findFreeSpot({ x: 185, y: 240 }, [{ x: 185, y: 284 }])).toEqual({ x: 185, y: 240 });
  });

  it('44px보다 가까운 다른 이모티콘이 있으면 겹치지 않는 가장 가까운 자리로 비킨다', () => {
    expect(findFreeSpot({ x: 185, y: 240 }, [{ x: 185, y: 280 }])).toEqual({ x: 185, y: 236 });
  });

  it('같은 자리에 놓으면 바로 위 44px로 비킨다', () => {
    expect(findFreeSpot({ x: 185, y: 240 }, [{ x: 185, y: 240 }])).toEqual({ x: 185, y: 196 });
  });

  it('10명이 5개씩 같은 자리에 붙여도 모두 44px 넘게 떨어진다', () => {
    const placed: PhotoPoint[] = [];
    for (let i = 0; i < 50; i += 1) {
      const spot = findFreeSpot(TAP_POINT, placed, SHORT_CAPTION);
      if (!spot) throw new Error(`${i + 1}번째 이모티콘을 붙일 자리가 없다`);
      placed.push(spot);
    }

    placed.forEach((a, i) =>
      placed.slice(i + 1).forEach((b) => {
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(44);
      }),
    );
  });

  it('사진 밖에 놓으면 안쪽으로 당긴 자리를 기준으로 찾는다', () => {
    expect(findFreeSpot({ x: -30, y: 600 }, [])).toEqual({ x: 20, y: 473 });
  });

  it('사진에 빈 곳이 없으면 null이다', () => {
    const everywhere = Array.from({ length: 38 * 50 }, (_, i) => ({
      x: (i % 38) * 10,
      y: Math.floor(i / 38) * 10,
    }));

    expect(findFreeSpot({ x: 145, y: 210 }, everywhere)).toBeNull();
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
      y: 368,
    });
  });

  it('칩 근처에서 비켜 붙을 때 칩 쪽이 더 가까워도 건너뛴다', () => {
    // 아래로 14px만 비키면 되지만 그 자리(y 419)는 칩에 걸린다
    const spot = findFreeSpot({ x: 185, y: 405 }, [{ x: 185, y: 375 }], SHORT_CAPTION);

    if (!spot) throw new Error('붙일 자리가 없다');
    expect(spot.y).toBeLessThanOrEqual(412);
    expect(Math.hypot(spot.x - 185, spot.y - 375)).toBeGreaterThanOrEqual(44);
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

describe('findStickerAt', () => {
  const card = { left: 16, top: 100, width: 400, height: 500 };
  // 화면에서 가운데가 (116, 200), (156, 200)
  const left = { id: 'left', x: 0.25, y: 0.2 };
  const right = { id: 'right', x: 0.35, y: 0.2 };

  it('누르는 칸(가운데에서 26px) 안이면 그 이모티콘과 가운데의 화면 좌표를 준다', () => {
    expect(findStickerAt({ x: 90, y: 226 }, [left, right], card)).toEqual({
      sticker: left,
      center: { x: 116, y: 200 },
    });
  });

  it('누르는 칸 밖이면 null이다', () => {
    expect(findStickerAt({ x: 89, y: 200 }, [left, right], card)).toBeNull();
    expect(findStickerAt({ x: 116, y: 227 }, [left, right], card)).toBeNull();
  });

  it('두 칸이 겹친 곳이면 가운데가 더 가까운 이모티콘이다', () => {
    expect(findStickerAt({ x: 134, y: 200 }, [left, right], card)?.sticker).toBe(left);
    expect(findStickerAt({ x: 138, y: 200 }, [left, right], card)?.sticker).toBe(right);
  });
});

describe('clientToPhoto', () => {
  it('카드 밖의 자리도 잘라 내지 않고 사진 px로 바꾼다', () => {
    const card = { left: 16, top: 134, width: 370, height: 493 };

    expect(clientToPhoto({ x: 6, y: 700 }, card)).toEqual({ x: -10, y: 566 });
  });
});
