import { describe, expect, it } from 'vitest';

import { KEYBOARD_GAP, photoRaise } from './photo-offset';

const PHOTO_BOTTOM = 647;
const VIEWPORT = 874;

describe('photoRaise', () => {
  it('키보드가 없으면 올리지 않는다', () => {
    expect(photoRaise(PHOTO_BOTTOM, VIEWPORT, 0)).toBe(0);
  });

  it('키보드에 가리면 사진 아래변이 키보드 위 32에 오도록 올린다', () => {
    const keyboardHeight = 304;
    const raise = photoRaise(PHOTO_BOTTOM, VIEWPORT, keyboardHeight);

    expect(PHOTO_BOTTOM - raise).toBe(VIEWPORT - keyboardHeight - KEYBOARD_GAP);
  });

  it('키보드가 낮아 이미 32 이상 떨어져 있으면 올리지 않는다', () => {
    expect(photoRaise(PHOTO_BOTTOM, VIEWPORT, 100)).toBe(0);
  });

  it('키보드가 높아 사진 위변이 화면 밖으로 나가더라도 아래변은 키보드 위 32에 둔다', () => {
    const keyboardHeight = 403;
    const raise = photoRaise(PHOTO_BOTTOM, VIEWPORT, keyboardHeight);

    expect(PHOTO_BOTTOM - raise).toBe(VIEWPORT - keyboardHeight - KEYBOARD_GAP);
  });
});
