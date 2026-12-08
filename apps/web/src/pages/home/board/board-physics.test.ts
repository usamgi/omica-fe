import { describe, expect, it } from 'vitest';

import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  CARD_HEIGHT,
  CARD_WIDTH,
  CENTER_X,
  CENTER_Y,
} from './board-layout';
import {
  MAX_ZOOM,
  MIN_ZOOM,
  clampToBounds,
  getBounds,
  glideStep,
  homeView,
  nextDoubleTapZoom,
  releaseVelocity,
  rubberBand,
  zoomAt,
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

describe('getBounds', () => {
  it('화면 가운데가 프레임 보드의 왼쪽 위 끝과 오른쪽 아래 끝 사이에 머문다', () => {
    const bounds = getBounds(SCREEN, 0.5);

    expect(bounds.maxX).toBe(SCREEN.x / 2);
    expect(bounds.maxY).toBe(SCREEN.y / 2);
    expect(bounds.minX).toBe(SCREEN.x / 2 - BOARD_WIDTH * 0.5);
    expect(bounds.minY).toBe(SCREEN.y / 2 - BOARD_HEIGHT * 0.5);
  });

  it('처음 위치는 범위 안이다', () => {
    const view = homeView(SCREEN);

    expect(clampToBounds(view, getBounds(SCREEN, 1))).toEqual(view);
  });
});

describe('rubberBand', () => {
  it('범위 안이면 그대로, 밖이면 넘은 만큼의 0.35배만 간다', () => {
    expect(rubberBand(50, 0, 100)).toBe(50);
    expect(rubberBand(200, 0, 100)).toBe(135);
    expect(rubberBand(-100, 0, 100)).toBe(-35);
  });
});

describe('zoomAt', () => {
  it('기준점 아래의 칸은 제자리에 남는다', () => {
    const view = { x: -300, y: -500, zoom: 1 };
    const anchor = { x: 120, y: 340 };
    const boardPoint = { x: (anchor.x - view.x) / view.zoom, y: (anchor.y - view.y) / view.zoom };

    const zoomed = zoomAt(view, 1.5, anchor);

    expect(zoomed.x + boardPoint.x * zoomed.zoom).toBeCloseTo(anchor.x);
    expect(zoomed.y + boardPoint.y * zoomed.zoom).toBeCloseTo(anchor.y);
  });

  it('배율을 0.4배에서 2배 사이로 자른다', () => {
    const view = { x: 0, y: 0, zoom: 1 };

    expect(zoomAt(view, 5, { x: 0, y: 0 }).zoom).toBe(MAX_ZOOM);
    expect(zoomAt(view, 0.1, { x: 0, y: 0 }).zoom).toBe(MIN_ZOOM);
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
  const bounds = { minX: -1000, maxX: 1000, minY: -1000, maxY: 1000 };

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
    const outside = { minX: 1000, maxX: 2000, minY: -1000, maxY: 1000 };
    const framesToStop = (range: typeof bounds) => {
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
    expect(nextDoubleTapZoom(1)).toBe(0.5);
    expect(nextDoubleTapZoom(2)).toBe(0.5);
    expect(nextDoubleTapZoom(0.75)).toBe(1);
    expect(nextDoubleTapZoom(0.4)).toBe(1);
  });
});
