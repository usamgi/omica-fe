import { describe, expect, it } from 'vitest';

import { centerCrop } from './capture-photo';

describe('centerCrop', () => {
  it('가로로 긴 영상은 가운데 세로 3:4만 자른다', () => {
    expect(centerCrop(1920, 1080)).toEqual({
      x: 555,
      y: 0,
      width: 810,
      height: 1080,
      outputWidth: 810,
      outputHeight: 1080,
    });
  });

  it('세로로 긴 영상은 위아래를 잘라 3:4로 맞춘다', () => {
    const crop = centerCrop(1080, 1920);

    expect(crop.width / crop.height).toBe(3 / 4);
    expect(crop.x).toBe(0);
    expect(crop.y).toBe((1920 - 1440) / 2);
  });

  it('긴 변이 1600px을 넘으면 비율을 지켜 줄인다', () => {
    const crop = centerCrop(3000, 4000);

    expect(crop.outputHeight).toBe(1600);
    expect(crop.outputWidth).toBe(1200);
  });

  it('이미 3:4인 작은 영상은 그대로 둔다', () => {
    expect(centerCrop(600, 800)).toMatchObject({ x: 0, y: 0, outputWidth: 600, outputHeight: 800 });
  });
});
