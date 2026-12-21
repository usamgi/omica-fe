import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MOCK_BLOCKED_USERS } from '@/pages/settings/mock/blocked-users';
import { SettingsPage } from '@/pages/settings/SettingsPage';
import { Toast } from '@/shared/ui/toast';

import { useBlockedUsersStore } from './blocked-users-store';
import { BlockedListPage } from './BlockedListPage';

// 설정 화면으로 돌아가는 테스트가 계정 블럭을 그린다
vi.mock('@/services/members/member-services', () => ({
  servGetNotificationSettings: vi.fn(() => Promise.resolve({ pushEnabled: true })),
  servUpdateNotificationSettings: vi.fn(),
  servGetSocialAccounts: vi.fn(() => Promise.resolve([])),
  servCreateLinkToken: vi.fn(),
  servDeleteSocialAccount: vi.fn(),
}));

function renderBlockedList() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/settings', '/settings/blocked']} initialIndex={1}>
        <Routes>
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/settings/blocked" element={<BlockedListPage />} />
        </Routes>
        <Toast />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const listedNames = () =>
  within(screen.getByRole('list', { name: '차단한 사람' }))
    .getAllByRole('listitem')
    .map((item) => item.textContent?.replace('해제', ''));

describe('BlockedListPage', () => {
  beforeEach(() => {
    useBlockedUsersStore.setState({ users: MOCK_BLOCKED_USERS });
  });

  it('최근에 차단한 사람부터 보여 주고, 사진이 없으면 닉네임 첫 글자를 보여 준다', () => {
    renderBlockedList();

    expect(listedNames()).toEqual(['민지', '서서준', '유진']);
  });

  it('해제를 누르면 그 사람 이름으로 확인 팝업이 뜨고, 취소하면 목록이 그대로다', async () => {
    renderBlockedList();

    await userEvent.click(screen.getByRole('button', { name: '민지님 차단 해제' }));
    const dialog = screen.getByRole('alertdialog', { name: '민지님 차단을\u00A0풀까요?' });
    expect(dialog).toHaveAccessibleDescription(/민지님에게는 알리지 않아요/);

    await userEvent.click(within(dialog).getByRole('button', { name: '취소' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(listedNames()).toHaveLength(3);
  });

  it('팝업에서 해제하면 그 사람이 목록에서 빠지고 토스트가 뜬다', async () => {
    renderBlockedList();

    await userEvent.click(screen.getByRole('button', { name: '민지님 차단 해제' }));
    const dialog = screen.getByRole('alertdialog');
    await userEvent.click(within(dialog).getByRole('button', { name: '해제' }));

    await waitFor(() => expect(listedNames()).toEqual(['서서준', '유진']));
    expect(screen.getByRole('status')).toHaveTextContent('차단을 풀었어요');
  });

  it('마지막 한 명을 풀면 빈 상태 안내를 보여 준다', async () => {
    useBlockedUsersStore.setState({ users: [MOCK_BLOCKED_USERS[0]] });
    renderBlockedList();

    await userEvent.click(screen.getByRole('button', { name: '민지님 차단 해제' }));
    await userEvent.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: '해제' }),
    );

    expect(await screen.findByText('차단한 계정이 없어요')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: '차단한 사람' })).not.toBeInTheDocument();
  });

  it('뒤로 가면 설정으로 돌아가고, 설정의 차단 목록 수는 남은 사람 수다', async () => {
    useBlockedUsersStore.setState({ users: MOCK_BLOCKED_USERS.slice(1) });
    renderBlockedList();

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    const row = await screen.findByRole('button', { name: /차단 목록/ });
    expect(row).toHaveTextContent('2명');
  });
});
