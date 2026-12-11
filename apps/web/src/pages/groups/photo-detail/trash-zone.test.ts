import { describe, expect, it } from 'vitest';

import { measureTrashNearness } from './trash-zone';

const CENTER = { x: 201, y: 774 };

describe('measureTrashNearness', () => {
  it('휴지통 상자 바깥 12px 안이면 올라간 상태다', () => {
    expect(measureTrashNearness({ x: 201 + 44, y: 774 - 44 }, CENTER)).toEqual({
      progress: 1,
      isOver: true,
    });
  });

  it('상자 바깥 12px을 넘으면 올라가지 않는다', () => {
    expect(measureTrashNearness({ x: 201 + 45, y: 774 }, CENTER).isOver).toBe(false);
  });

  it('가운데에서 240px 넘게 떨어지면 반응하지 않는다', () => {
    expect(measureTrashNearness({ x: 201, y: 774 - 300 }, CENTER)).toEqual({
      progress: 0,
      isOver: false,
    });
  });

  it('240px 안에서는 가까울수록 커진다', () => {
    const far = measureTrashNearness({ x: 201, y: 774 - 200 }, CENTER).progress;
    const near = measureTrashNearness({ x: 201, y: 774 - 100 }, CENTER).progress;

    expect(far).toBeGreaterThan(0);
    expect(near).toBeGreaterThan(far);
    expect(near).toBeLessThan(1);
  });
});
