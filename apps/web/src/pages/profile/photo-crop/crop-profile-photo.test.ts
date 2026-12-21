import { describe, expect, it } from 'vitest';

import { profileCropRect } from './crop-profile-photo';

describe('profileCropRect', () => {
  it('칸과 같은 비율의 사진은 폭의 260/370을 가운데에서 자른다', () => {
    expect(profileCropRect(370, 493)).toEqual({ x: 55, y: 116.5, size: 260 });
  });

  it('칸보다 길쭉한 9:16 사진은 높이에 맞춘 칸 폭으로 원 크기를 정한다', () => {
    const { x, y, size } = profileCropRect(900, 1600);

    expect(size).toBeCloseTo(1600 * (370 / 493) * (260 / 370));
    expect(x).toBeCloseTo((900 - size) / 2);
    expect(y).toBeCloseTo((1600 - size) / 2);
  });

  it('칸보다 납작한 사진은 폭에 맞춰 원 크기를 정한다', () => {
    expect(profileCropRect(1480, 1110)).toEqual({ x: 220, y: 35, size: 1040 });
  });

  it('원이 사진 밖으로 나갈 만큼 납작하면 사진 높이만큼만 자른다', () => {
    expect(profileCropRect(3700, 1000)).toEqual({ x: 1350, y: 0, size: 1000 });
  });
});
