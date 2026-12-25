import { describe, expect, it } from 'vitest';

import { boardRange, CARD_HEIGHT, CARD_WIDTH, CENTER_X, CENTER_Y } from './board-layout';
import {
  type BoardBounds,
  MAX_ZOOM,
  MIN_ZOOM,
  clampToBounds,
  getBounds,
  glideStep,
  homeView,
  minZoomOf,
  nextDoubleTapZoom,
  openedRingView,
  releaseVelocity,
  rubberBand,
  zoomAt,
  focusView,
} from './board-physics';

const SCREEN = { x: 402, y: 874 };

describe('homeView', () => {
  it('1배이고 내 칸의 가운데가 화면 가운데보다 30px 아래에 온다', () => {
    const view = homeView(SCREEN);

    expect(view.zoom).toBe(1);
    expect(view.x + CENTER_X + CARD_WIDTH / 2).toBe(SCREEN.x / 2);
    expect(view.y + CENTER_Y + CARD_HEIGHT / 2).toBe(SCREEN.y / 2 + 30);
  });
});

/** 고리마다 그 고리를 채우는 친구 수입니다. */
const FRIENDS = { one: 6, two: 18, three: 29 };

describe('getBounds', () => {
  const reachOf = (friends: number) => getBounds(SCREEN, 1, boardRange(friends)).reach;

  it('1배에서 시안 표의 거리만큼 움직인다', () => {
    expect(reachOf(FRIENDS.one)).toEqual({ x: 80, y: 112 });
    expect(reachOf(FRIENDS.two)).toEqual({ x: 240, y: 320 });
    expect(reachOf(FRIENDS.three)).toEqual({ x: 400, y: 528 });
  });

  it('좌우 끝에서는 육각형 모서리만큼 상하로 덜 움직인다', () => {
    const cornerReach = (friends: number) => {
      const bounds = getBounds(SCREEN, 1, boardRange(friends));
      const { center } = bounds;
      const corner = clampToBounds({ x: center.x + 9999, y: center.y + 9999, zoom: 1 }, bounds);

      return Math.round(corner.y - center.y);
    };

    expect([FRIENDS.one, FRIENDS.two, FRIENDS.three].map(cornerReach)).toEqual([111, 212, 313]);
  });

  it('초대 칸만 있으면 좌우로 움직이지 않는다', () => {
    expect(reachOf(0)).toEqual({ x: 0, y: 112 });
  });

  it('처음 위치는 움직일 수 있는 범위의 가운데다', () => {
    const view = homeView(SCREEN);
    const bounds = getBounds(SCREEN, 1, boardRange(FRIENDS.one));

    expect(bounds.center).toEqual({ x: view.x, y: view.y });
    expect(clampToBounds(view, bounds)).toEqual(view);
  });
});

describe('minZoomOf', () => {
  const minZoom = (friends: number, screen = SCREEN) => minZoomOf(screen, boardRange(friends));

  it('그리는 고리가 단어 카드와 탭 바 사이에 다 들어오는 배율이다', () => {
    expect(minZoom(FRIENDS.one)).toBe(0.75);
    expect(minZoom(FRIENDS.two)).toBeCloseTo(0.448, 3);
  });

  it('고리가 많거나 화면이 작아도 0.4배보다, 화면이 커도 1배보다 벗어나지 않는다', () => {
    expect(minZoom(60)).toBe(MIN_ZOOM);
    expect(minZoom(FRIENDS.one, { x: 320, y: 400 })).toBe(MIN_ZOOM);
    expect(minZoom(FRIENDS.one, { x: 2000, y: 2000 })).toBe(1);
  });
});

describe('openedRingView', () => {
  it('새 고리가 한눈에 들어오게 줄이고 새 사진 쪽 끝을 보여 준다', () => {
    const range = boardRange(19);
    const view = openedRingView(SCREEN, range);
    const { center, reach } = getBounds(SCREEN, view.zoom, range);

    expect(view.zoom).toBe(minZoomOf(SCREEN, range));
    expect(reach.x).toBeGreaterThan(0);
    expect(view.x).toBe(center.x + reach.x);
    expect(view.y).toBe(center.y);
  });
});

describe('rubberBand', () => {
  const bounds = getBounds(SCREEN, 1, boardRange(FRIENDS.one));
  const { center, reach } = bounds;

  it('범위 안이면 손가락을 그대로 따라간다', () => {
    const view = { x: center.x + 50, y: center.y - 40, zoom: 1 };

    expect(rubberBand(view, bounds)).toEqual(view);
  });

  it('범위 밖이면 조금만 따라가고 아무리 끌어도 24px를 넘지 않는다', () => {
    const excess = (distance: number) =>
      rubberBand({ x: center.x + reach.x + distance, y: center.y, zoom: 1 }, bounds).x -
      (center.x + reach.x);

    expect(excess(10)).toBeGreaterThan(0);
    expect(excess(10)).toBeLessThan(4);
    expect(excess(60)).toBeGreaterThan(excess(10));
    expect(excess(5000)).toBeLessThanOrEqual(24);
  });
});

describe('zoomAt', () => {
  it('기준점 아래의 칸은 제자리에 남는다', () => {
    const view = { x: -300, y: -500, zoom: 1 };
    const anchor = { x: 120, y: 340 };
    const boardPoint = { x: (anchor.x - view.x) / view.zoom, y: (anchor.y - view.y) / view.zoom };

    const zoomed = zoomAt(view, 1.5, anchor, MIN_ZOOM);

    expect(zoomed.x + boardPoint.x * zoomed.zoom).toBeCloseTo(anchor.x);
    expect(zoomed.y + boardPoint.y * zoomed.zoom).toBeCloseTo(anchor.y);
  });

  it('배율을 가장 작은 배율과 2배 사이로 자른다', () => {
    const view = { x: 0, y: 0, zoom: 1 };

    expect(zoomAt(view, 5, { x: 0, y: 0 }, 0.75).zoom).toBe(MAX_ZOOM);
    expect(zoomAt(view, 0.1, { x: 0, y: 0 }, 0.75).zoom).toBe(0.75);
  });
});

describe('releaseVelocity', () => {
  it('최근 움직임의 처음과 끝으로 속도를 잰다', () => {
    const samples = [
      { x: 0, y: 0, time: 1000 },
      { x: 50, y: -20, time: 1100 },
    ];

    expect(releaseVelocity(samples, 1110)).toEqual({ x: 0.5, y: -0.2 });
  });

  it('멈췄다 떼거나 아주 느리면 미끄러지지 않는다', () => {
    const fast = [
      { x: 0, y: 0, time: 1000 },
      { x: 50, y: 0, time: 1100 },
    ];
    const slow = [
      { x: 0, y: 0, time: 1000 },
      { x: 2, y: 0, time: 1100 },
    ];

    expect(releaseVelocity(fast, 1200)).toBeNull();
    expect(releaseVelocity(slow, 1100)).toBeNull();
  });
});

describe('glideStep', () => {
  const bounds: BoardBounds = {
    center: { x: 0, y: 0 },
    reach: { x: 1000, y: 1000 },
    cornerStart: 1000,
  };

  it('속도만큼 움직이고 점점 느려지다 멈춘다', () => {
    let step = glideStep({ x: 0, y: 0, zoom: 1 }, { x: 1, y: 0 }, bounds, 16);

    expect(step.view.x).toBe(16);
    expect(step.velocity.x).toBeLessThan(1);

    let frames = 0;
    while (!step.isStopped && frames < 1000) {
      step = glideStep(step.view, step.velocity, bounds, 16);
      frames += 1;
    }
    expect(step.isStopped).toBe(true);
  });

  it('범위 밖에서는 안보다 훨씬 빨리 멈춘다', () => {
    const outside = { ...bounds, center: { x: 1500, y: 0 }, reach: { x: 500, y: 1000 } };
    const framesToStop = (range: BoardBounds) => {
      let step = glideStep({ x: 0, y: 0, zoom: 1 }, { x: 1, y: 0 }, range, 16);
      let frames = 1;
      while (!step.isStopped) {
        step = glideStep(step.view, step.velocity, range, 16);
        frames += 1;
      }
      return frames;
    };

    expect(framesToStop(outside)).toBeLessThan(framesToStop(bounds) / 3);
  });
});

describe('nextDoubleTapZoom', () => {
  it('0.75배보다 크면 0.5배로 줄이고, 아니면 1배로 돌아온다', () => {
    expect(nextDoubleTapZoom(1, MIN_ZOOM)).toBe(0.5);
    expect(nextDoubleTapZoom(2, MIN_ZOOM)).toBe(0.5);
    expect(nextDoubleTapZoom(0.75, MIN_ZOOM)).toBe(1);
    expect(nextDoubleTapZoom(0.4, MIN_ZOOM)).toBe(1);
  });

  it('가장 작은 배율이 0.5배보다 크면 그 배율과 1배를 오간다', () => {
    expect(nextDoubleTapZoom(1, 0.8)).toBe(0.8);
    expect(nextDoubleTapZoom(0.8, 0.8)).toBe(1);
  });
});

describe('focusView', () => {
  const screen = { x: 402, y: 874 };

  it('시안의 틀이면 1.665배로 커지고 카드 가운데가 화면 가운데에 온다', () => {
    const view = focusView(screen, { x: 700, y: 900 }, { top: 286, bottom: 619 });

    expect(view.zoom).toBeCloseTo(1.665);
    expect(view.x + 700 * view.zoom).toBeCloseTo(201);
    expect(view.y + 900 * view.zoom).toBeCloseTo(452.5);
  });

  it('틀이 아무리 길어도 1.95배를 넘지 않는다', () => {
    expect(focusView(screen, { x: 0, y: 0 }, { top: 100, bottom: 800 }).zoom).toBe(1.95);
  });
});
