import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { servWithdraw } from '@/services/members/member-services';
import { ApiError } from '@/shared/api/api-fetch';
import { createMutationCache } from '@/shared/api/mutation-cache';
import { tokenStorage } from '@/shared/auth/token-storage';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { WithdrawDonePage } from './WithdrawDonePage';
import { WithdrawPage } from './WithdrawPage';

vi.mock('@/services/members/member-services', () => ({ servWithdraw: vi.fn() }));

beforeEach(() => {
  vi.mocked(servWithdraw).mockReset().mockResolvedValue(undefined);
  useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  tokenStorage.clear();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 204 })));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderWithdraw() {
  const queryClient = new QueryClient({
    mutationCache: createMutationCache(),
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  queryClient.setQueryData(['members', 'me'], { nickname: '지우' });
  const view = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/settings', '/settings/withdraw']} initialIndex={1}>
        <Routes>
          <Route path="/settings" element={<p>설정 화면</p>} />
          <Route path="/settings/withdraw" element={<WithdrawPage />} />
          <Route path="/withdrawn" element={<WithdrawDonePage />} />
          <Route path="/login" element={<p>로그인 화면</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return { ...view, queryClient };
}

describe('WithdrawPage', () => {
  it('확인 체크 전에는 탈퇴하기를 누를 수 없다', () => {
    renderWithdraw();

    expect(screen.getByRole('button', { name: '탈퇴하기' })).toBeDisabled();
  });

  it('확인을 체크하면 탈퇴하기가 눌리고, 다시 누르면 막힌다', async () => {
    renderWithdraw();
    const confirm = screen.getByRole('checkbox', { name: '위 내용을 모두 확인했어요' });

    await userEvent.click(confirm);
    expect(screen.getByRole('button', { name: '탈퇴하기' })).toBeEnabled();

    await userEvent.click(confirm);
    expect(screen.getByRole('button', { name: '탈퇴하기' })).toBeDisabled();
  });

  it('더 써 볼게요를 누르면 설정으로 돌아간다', async () => {
    renderWithdraw();

    await userEvent.click(screen.getByRole('button', { name: '더 써 볼게요' }));

    expect(screen.getByText('설정 화면')).toBeInTheDocument();
  });

  it('탈퇴하면 서버에 탈퇴를 보내고 로그인 토큰과 화면 데이터를 지운 뒤 완료 화면으로 가고, 시작 화면으로를 누르면 로그인 화면으로 간다', async () => {
    tokenStorage.save({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    const { queryClient } = renderWithdraw();

    await userEvent.click(screen.getByRole('checkbox', { name: '위 내용을 모두 확인했어요' }));
    await userEvent.click(screen.getByRole('button', { name: '탈퇴하기' }));

    expect(await screen.findByRole('heading', { name: '탈퇴 완료' })).toBeInTheDocument();
    expect(servWithdraw).toHaveBeenCalledTimes(1);
    expect(tokenStorage.getAccessToken()).toBeNull();
    expect(tokenStorage.getRefreshToken()).toBeNull();
    expect(queryClient.getQueryCache().getAll()).toEqual([]);
    expect(screen.queryByRole('button', { name: '뒤로 가기' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '시작 화면으로' }));

    expect(screen.getByText('로그인 화면')).toBeInTheDocument();
  });

  it('탈퇴하는 동안에는 탈퇴하기를 다시 누를 수 없다', async () => {
    vi.mocked(servWithdraw).mockReturnValue(new Promise(() => {}));
    renderWithdraw();

    await userEvent.click(screen.getByRole('checkbox', { name: '위 내용을 모두 확인했어요' }));
    await userEvent.click(screen.getByRole('button', { name: '탈퇴하기' }));

    expect(screen.getByRole('button', { name: '탈퇴하기' })).toBeDisabled();
    expect(servWithdraw).toHaveBeenCalledTimes(1);
  });

  it('탈퇴하지 못하면 화면에 남아 실패를 알리고 로그인을 지우지 않는다', async () => {
    vi.mocked(servWithdraw).mockRejectedValue(new ApiError(503, ''));
    tokenStorage.save({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    renderWithdraw();

    await userEvent.click(screen.getByRole('checkbox', { name: '위 내용을 모두 확인했어요' }));
    await userEvent.click(screen.getByRole('button', { name: '탈퇴하기' }));

    await waitFor(() =>
      expect(useToastStore.getState().message).toBe('탈퇴하지 못했어요. 다시 시도해 주세요'),
    );
    expect(screen.getByRole('button', { name: '탈퇴하기' })).toBeEnabled();
    expect(screen.queryByRole('heading', { name: '탈퇴 완료' })).not.toBeInTheDocument();
    expect(tokenStorage.getAccessToken()).toBe('access-1');
  });
});
