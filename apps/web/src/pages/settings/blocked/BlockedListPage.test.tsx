import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SettingsPage } from '@/pages/settings/SettingsPage';
import { servDeleteBlock, servGetBlockedMembers } from '@/services/blocks/block-services';
import type { BlockedMemberResponse } from '@/services/blocks/block-types';
import { ApiError } from '@/shared/api/api-fetch';
import { createMutationCache } from '@/shared/api/mutation-cache';
import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { BlockedListPage } from './BlockedListPage';

vi.mock('@/services/blocks/block-services', () => ({
  servGetBlockedMembers: vi.fn(),
  servDeleteBlock: vi.fn(),
}));

// 설정 화면으로 돌아가는 테스트가 알림과 계정 블럭을 그린다
vi.mock('@/services/members/member-services', () => ({
  servGetNotificationSettings: vi.fn(() => Promise.resolve({ pushEnabled: true })),
  servUpdateNotificationSettings: vi.fn(),
  servGetSocialAccounts: vi.fn(() => Promise.resolve([])),
  servCreateLinkToken: vi.fn(),
  servDeleteSocialAccount: vi.fn(),
  servLinkAppSocialAccount: vi.fn(),
}));

/** 최근에 차단한 순. 서준은 프로필 사진이 없다 */
const BLOCKED: BlockedMemberResponse[] = [
  {
    memberId: 'm-minji',
    nickname: '민지',
    profileImageUrl: 'https://cdn.example/minji.jpg',
    blockedAt: '2026-12-19T10:00:00+09:00',
  },
  {
    memberId: 'm-seojun',
    nickname: '서준',
    profileImageUrl: null,
    blockedAt: '2026-12-18T10:00:00+09:00',
  },
  {
    memberId: 'm-yujin',
    nickname: '유진',
    profileImageUrl: 'https://cdn.example/yujin.jpg',
    blockedAt: '2026-12-17T10:00:00+09:00',
  },
];

beforeEach(() => {
  vi.mocked(servGetBlockedMembers).mockReset().mockResolvedValue(BLOCKED);
  vi.mocked(servDeleteBlock).mockReset().mockResolvedValue(undefined);
  useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
});

function renderBlockedList() {
  const queryClient = new QueryClient({
    mutationCache: createMutationCache(),
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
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

async function confirmUnblock(nickname: string) {
  await userEvent.click(await screen.findByRole('button', { name: `${nickname}님 차단 해제` }));
  await userEvent.click(
    within(screen.getByRole('alertdialog')).getByRole('button', { name: '해제' }),
  );
}

describe('BlockedListPage', () => {
  it('서버가 준 순서대로 보여 주고, 사진이 없으면 닉네임 첫 글자를 보여 준다', async () => {
    renderBlockedList();

    await screen.findByRole('list', { name: '차단한 사람' });
    expect(listedNames()).toEqual(['민지', '서서준', '유진']);
  });

  it('읽는 동안에는 불러오는 중이라고 안내한다', () => {
    vi.mocked(servGetBlockedMembers).mockReturnValue(new Promise(() => {}));
    renderBlockedList();

    expect(screen.getByText('차단 목록을 불러오는 중이에요')).toBeInTheDocument();
  });

  it('읽지 못하면 안내를 보이고, 다시 시도하면 목록을 보여 준다', async () => {
    vi.mocked(servGetBlockedMembers).mockRejectedValueOnce(new ApiError(503, ''));
    renderBlockedList();

    expect(await screen.findByText('차단 목록을 불러오지 못했어요')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    await waitFor(() => expect(listedNames()).toEqual(['민지', '서서준', '유진']));
  });

  it('차단한 사람이 없으면 빈 상태 안내를 보여 준다', async () => {
    vi.mocked(servGetBlockedMembers).mockResolvedValue([]);
    renderBlockedList();

    expect(await screen.findByText('차단한 계정이 없어요')).toBeInTheDocument();
  });

  it('해제를 누르면 그 사람 이름으로 확인 팝업이 뜨고, 취소하면 서버에 보내지 않고 목록이 그대로다', async () => {
    renderBlockedList();

    await userEvent.click(await screen.findByRole('button', { name: '민지님 차단 해제' }));
    const dialog = screen.getByRole('alertdialog', { name: '민지님 차단을 풀까요?' });
    expect(dialog).toHaveAccessibleDescription(/민지님에게는 알리지 않아요/);

    await userEvent.click(within(dialog).getByRole('button', { name: '취소' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(listedNames()).toHaveLength(3);
    expect(servDeleteBlock).not.toHaveBeenCalled();
  });

  it('팝업에서 해제하면 그 사람의 차단을 서버에서 풀고, 목록에서 빼고 토스트를 띄운다', async () => {
    renderBlockedList();

    await confirmUnblock('민지');

    await waitFor(() => expect(listedNames()).toEqual(['서서준', '유진']));
    expect(servDeleteBlock).toHaveBeenCalledWith('m-minji', expect.anything());
    expect(screen.getByRole('status')).toHaveTextContent('차단을 풀었어요');
  });

  it('서버에서 풀지 못하면 그 사람을 목록에 남기고 실패를 알린다', async () => {
    vi.mocked(servDeleteBlock).mockRejectedValue(new ApiError(503, ''));
    renderBlockedList();

    await confirmUnblock('민지');

    await waitFor(() =>
      expect(useToastStore.getState().message).toBe('차단을 풀지 못했어요. 다시 시도해 주세요'),
    );
    expect(listedNames()).toEqual(['민지', '서서준', '유진']);
  });

  it('마지막 한 명을 풀면 빈 상태 안내를 보여 준다', async () => {
    vi.mocked(servGetBlockedMembers).mockResolvedValue([BLOCKED[0]]);
    renderBlockedList();

    await confirmUnblock('민지');

    expect(await screen.findByText('차단한 계정이 없어요')).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: '차단한 사람' })).not.toBeInTheDocument();
  });

  it('풀고 뒤로 가면 설정으로 돌아가고, 설정의 차단 목록 수는 남은 사람 수다', async () => {
    vi.mocked(servDeleteBlock).mockImplementation(async (memberId) => {
      vi.mocked(servGetBlockedMembers).mockResolvedValue(
        BLOCKED.filter((member) => member.memberId !== memberId),
      );
    });
    renderBlockedList();

    await confirmUnblock('민지');
    await waitFor(() => expect(listedNames()).toHaveLength(2));
    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    await waitFor(() =>
      expect(screen.getByRole('button', { name: /차단 목록/ })).toHaveTextContent('2명'),
    );
  });
});
