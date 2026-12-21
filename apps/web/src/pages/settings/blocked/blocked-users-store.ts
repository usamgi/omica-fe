import { create } from 'zustand';

import { MOCK_BLOCKED_USERS } from '@/pages/settings/mock/blocked-users';
import type { BlockedUser } from '@/pages/settings/settings-types';

interface BlockedUsersState {
  users: BlockedUser[];
  unblock: (id: string) => void;
}

/**
 * 차단 목록입니다. 설정의 "차단 목록" 사람 수와 차단 목록 화면이 함께 봅니다.
 *
 * @remarks 서버가 붙기 전에는 목업으로 시작하고, 차단을 풀면 앱을 새로 열 때까지 빠진 채로 있습니다.
 */
export const useBlockedUsersStore = create<BlockedUsersState>()((set) => ({
  users: MOCK_BLOCKED_USERS,
  unblock: (id) => set((state) => ({ users: state.users.filter((user) => user.id !== id) })),
}));
