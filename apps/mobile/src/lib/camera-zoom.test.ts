import { describe, expect, it } from 'vitest';

import {
  centerCropRect,
  followZoomRatio,
  pinchZoomRatio,
  splitZoomRatio,
  startZoomRatio,
} from './camera-zoom';

describe('startZoomRatio', () => {
  it('iOS 전면만 당긴 채로 시작하고, 센서로만 당길 수 있는 배율이다', () => {
    const front = startZoomRatio('user', 'ios');

    expect(front).toBeGreaterThan(1);
    expect(splitZoomRatio(front, 'ios').crop).toBe(1);
    expect(startZoomRatio('environment', 'ios')).toBe(1);
    expect(startZoomRatio('user', 'android')).toBe(1);
  });
});

describe('pinchZoomRatio', () => {
  it('벌린 만큼 배율을 곱한다', () => {
    expect(pinchZoomRatio(2, 1.5)).toBe(3);
  });

  it('1배보다 작아지거나 5배보다 커지지 않는다', () => {
    expect(pinchZoomRatio(1, 0.5)).toBe(1);
    expect(pinchZoomRatio(4, 3)).toBe(5);
  });
});

describe('splitZoomRatio', () => {
  it.each(['ios', 'android'])('%s에서 1배는 카메라도 미리보기도 당기지 않는다', (platform) => {
    expect(splitZoomRatio(1, platform)).toEqual({ zoom: 0, crop: 1 });
  });

  it('iOS는 센서가 바뀌기 전까지만 카메라로 당기고, 나머지는 미리보기로 확대한다', () => {
    const limit = splitZoomRatio(1.9, 'ios');
    const beyond = splitZoomRatio(3.8, 'ios');

    expect(splitZoomRatio(1.5, 'ios').crop).toBe(1);
    expect(limit.crop).toBe(1);
    expect(beyond.zoom).toBe(limit.zoom);
    expect(beyond.crop).toBeCloseTo(2);
  });

  it('Android는 기기마다 다른 카메라 줌을 쓰지 않고 미리보기로만 확대한다', () => {
    expect(splitZoomRatio(3, 'android')).toEqual({ zoom: 0, crop: 3 });
  });
});

describe('centerCropRect', () => {
  it('비율을 지켜 가운데를 자르고, 1배면 전체를 돌려준다', () => {
    expect(centerCropRect(3024, 4032, 2)).toEqual({
      originX: 756,
      originY: 1008,
      width: 1512,
      height: 2016,
    });
    expect(centerCropRect(3024, 4032, 1)).toEqual({
      originX: 0,
      originY: 0,
      width: 3024,
      height: 4032,
    });
  });

  it('폰을 눕혀 찍은 가로 사진도 세로 3:4로 자르고, 확대했으면 그만큼 더 자른다', () => {
    expect(centerCropRect(4032, 3024, 1)).toEqual({
      originX: 882,
      originY: 0,
      width: 2268,
      height: 3024,
    });
    expect(centerCropRect(4032, 3024, 2)).toEqual({
      originX: 1449,
      originY: 756,
      width: 1134,
      height: 1512,
    });
  });
});

describe('followZoomRatio', () => {
  it.each([
    [1, 5],
    [5, 1],
  ])('%d배에서 %d배로 지나치지 않고 다가가 끝내 닿는다', (start, target) => {
    let ratio = start;
    for (let frame = 0; frame < 60; frame += 1) {
      const next = followZoomRatio(ratio, target);
      expect(Math.abs(target - next)).toBeLessThanOrEqual(Math.abs(target - ratio));
      expect(next).toBeGreaterThanOrEqual(1);
      expect(next).toBeLessThanOrEqual(5);
      ratio = next;
    }

    expect(ratio).toBe(target);
  });

  it('당길 때와 풀 때 같은 비율로 움직인다', () => {
    const zoomIn = followZoomRatio(1, 4) / 1;
    const zoomOut = 4 / followZoomRatio(4, 1);

    expect(zoomIn).toBeCloseTo(zoomOut);
  });
});
