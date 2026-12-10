import { beforeEach, describe, expect, it } from 'vitest';

import { MOCK_BLOCKED_USERS } from '@/pages/settings/mock/blocked-users';

import { useBlockedUsersStore } from './blocked-users-store';

describe('useBlockedUsersStore', () => {
  beforeEach(() => {
    useBlockedUsersStore.setState({ users: MOCK_BLOCKED_USERS });
  });

  it('차단을 풀면 그 사람만 빠지고 나머지 순서는 그대로다', () => {
    useBlockedUsersStore.getState().unblock('minji');

    expect(useBlockedUsersStore.getState().users.map((user) => user.nickname)).toEqual([
      '서준',
      '유진',
    ]);
  });

  it('목록에 없는 사람을 풀면 아무것도 바뀌지 않는다', () => {
    useBlockedUsersStore.getState().unblock('nobody');

    expect(useBlockedUsersStore.getState().users).toHaveLength(3);
  });
});
