import { afterEach, describe, expect, it } from 'vitest';

import { pendingInvite } from './pending-invite';

describe('pendingInvite', () => {
  afterEach(() => {
    sessionStorage.clear();
  });

  it('맡겨 둔 초대가 없으면 null이다', () => {
    expect(pendingInvite.takeConfirmPath()).toBeNull();
  });

  it('맡겨 둔 코드로 그룹 참여 확인 주소를 만들고, 한 번 꺼내면 지운다', () => {
    pendingInvite.save('AB12CD34');

    expect(pendingInvite.takeConfirmPath()).toBe('/groups/join/confirm?code=AB12CD34');
    expect(pendingInvite.takeConfirmPath()).toBeNull();
  });
});
