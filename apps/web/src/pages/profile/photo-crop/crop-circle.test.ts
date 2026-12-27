import { describe, expect, it } from 'vitest';

import { moveCrop, scaleCrop } from './crop-circle';

const CROP = { x: 100, y: 200, size: 400 };

describe('moveCrop', () => {
  it('원을 준 만큼 옮긴다', () => {
    expect(moveCrop(CROP, 30, -50, 1000, 1200)).toEqual({ x: 130, y: 150, size: 400 });
  });

  it('사진 끝에 닿으면 그 자리에서 멈춘다', () => {
    expect(moveCrop(CROP, -500, 2000, 1000, 1200)).toEqual({ x: 0, y: 800, size: 400 });
  });
});

describe('scaleCrop', () => {
  it('가운데를 지킨 채 키운다', () => {
    expect(scaleCrop(CROP, 1.5, 1000, 1200)).toEqual({ x: 0, y: 100, size: 600 });
  });

  it('사진 짧은 변보다 크게 키우지 않는다', () => {
    expect(scaleCrop(CROP, 10, 1000, 1200).size).toBe(1000);
  });

  it('사진 짧은 변의 1/4보다 작게 줄이지 않는다', () => {
    expect(scaleCrop(CROP, 0.1, 1000, 1200)).toEqual({ x: 175, y: 275, size: 250 });
  });

  it('사진 끝에서 키우면 사진 안쪽으로 밀어 넣는다', () => {
    expect(scaleCrop({ x: 600, y: 0, size: 400 }, 1.2, 1000, 1200)).toEqual({
      x: 520,
      y: 0,
      size: 480,
    });
  });
});
