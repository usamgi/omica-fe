import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';

import type { InviteDetail } from '@/services/invites/invite-types';
import { createMutationCache } from '@/shared/api/mutation-cache';
import { Toast } from '@/shared/ui/toast';

/** 참여 흐름 테스트가 함께 쓰는 초대. 테스트마다 필요한 값만 덮어씁니다. */
export const OPEN_INVITE: InviteDetail = {
  isValid: true,
  roomId: 'room-1',
  roomName: '우3기',
  emoji: '🐣',
  roomCreatedAt: '2026-11-24T03:00:00Z',
  memberCount: 5,
  maxMembers: 10,
  isFull: false,
  members: [
    { nickname: '서현', profileImageUrl: 'https://cdn.example.com/a.jpg' },
    { nickname: '셀린', profileImageUrl: null },
  ],
  isJoined: false,
};

/**
 * 참여 흐름의 한 화면을 쿼리와 라우터, 토스트와 함께 그리고, 이동할 화면들은 이름만 보이게 둡니다.
 * `state`는 그 화면으로 올 때의 라우터 state이고, 그 앞에는 코드 입력 화면이 이력으로 있습니다.
 */
export function renderJoinStep(path: string, page: ReactNode, state?: unknown) {
  const queryClient = new QueryClient({
    mutationCache: createMutationCache(),
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const [pathname, search = ''] = path.split('?');
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter
        initialEntries={['/groups/join', { pathname, search: search && `?${search}`, state }]}
        initialIndex={1}
      >
        <Routes>
          <Route path={pathname} element={page} />
          <Route path="/groups/join" element={<p>코드 입력 화면</p>} />
          <Route path="/groups/join/confirm" element={<p>그룹 참여 확인 화면</p>} />
          <Route path="/groups/join/nickname" element={<p>닉네임 설정 화면</p>} />
          <Route path="/groups/join/done" element={<p>참여 완료 화면</p>} />
          <Route path="/home" element={<p>홈 화면</p>} />
          <Route path="/groups/room-1" element={<p>우3기 그룹 상세 화면</p>} />
        </Routes>
        <Toast />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
