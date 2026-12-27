import { describe, expect, it } from 'vitest';

import { MENU_HEIGHT, placeMenu } from './menu-position';

const SCREEN_HEIGHT = 874;

describe('placeMenu', () => {
  it('아래에 자리가 있으면 메시지 8px 아래에 둔다', () => {
    expect(placeMenu({ top: 300, bottom: 358 }, SCREEN_HEIGHT)).toEqual({
      top: 366,
      opensUp: false,
    });
  });

  it('아래 자리가 모자라면 메시지 8px 위로 펼친다', () => {
    const { top, opensUp } = placeMenu({ top: 710, bottom: 780 }, SCREEN_HEIGHT);

    expect(opensUp).toBe(true);
    expect(top + MENU_HEIGHT).toBe(702);
  });

  it('긴 메시지라 위아래 모두 모자라면 화면 안에 겹쳐 둔다', () => {
    const { top, opensUp } = placeMenu({ top: 60, bottom: 850 }, SCREEN_HEIGHT);

    expect(opensUp).toBe(false);
    expect(top + MENU_HEIGHT).toBe(866);
  });
});
