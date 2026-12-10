import { describe, expect, it } from 'vitest';

import { KEYBOARD_GAP, photoRaise } from './photo-offset';

const PHOTO = { top: 154, bottom: 647 };
const VIEWPORT = 874;

describe('photoRaise', () => {
  it('키보드가 없으면 올리지 않는다', () => {
    expect(photoRaise(PHOTO, VIEWPORT, 0)).toBe(0);
  });

  it('키보드에 가리면 사진 아래변이 키보드 위 32에 오도록 올린다', () => {
    const keyboardHeight = 304;
    const raise = photoRaise(PHOTO, VIEWPORT, keyboardHeight);

    expect(PHOTO.bottom - raise).toBe(VIEWPORT - keyboardHeight - KEYBOARD_GAP);
  });

  it('키보드가 낮아 이미 32 이상 떨어져 있으면 올리지 않는다', () => {
    expect(photoRaise(PHOTO, VIEWPORT, 100)).toBe(0);
  });

  it('키보드가 아주 높아도 사진 위변이 화면 밖으로 나갈 만큼은 올리지 않는다', () => {
    expect(photoRaise(PHOTO, VIEWPORT, 800)).toBe(PHOTO.top);
  });
});
