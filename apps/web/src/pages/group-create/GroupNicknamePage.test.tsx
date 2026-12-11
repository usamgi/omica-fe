import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { servCreateRoom } from '@/services/rooms/rooms-services';
import { ApiError } from '@/shared/api/api-fetch';
import { createMutationCache } from '@/shared/api/mutation-cache';
import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { useGroupCreateStore } from './group-create-store';
import { GroupNicknamePage } from './GroupNicknamePage';

vi.mock('@/services/rooms/rooms-services', () => ({ servCreateRoom: vi.fn() }));

function renderNicknamePage() {
  const queryClient = new QueryClient({
    mutationCache: createMutationCache(),
    defaultOptions: { mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/groups/new/nickname']}>
        <Routes>
          <Route path="/groups/new" element={<p>그룹 이름 화면</p>} />
          <Route path="/groups/new/nickname" element={<GroupNicknamePage />} />
          <Route path="/groups/new/invite" element={<p>멤버 초대 화면</p>} />
        </Routes>
        <Toast />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('GroupNicknamePage', () => {
  beforeEach(() => {
    useGroupCreateStore.setState({ name: '우3기', emoji: '🐣', nickname: '', createdRoom: null });
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  });

  afterEach(() => {
    vi.mocked(servCreateRoom).mockReset();
  });

  it('닉네임을 입력하기 전에는 다음 버튼을 누를 수 없다', () => {
    renderNicknamePage();

    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });

  it('빈칸만 입력하면 다음 버튼을 누를 수 없다', async () => {
    renderNicknamePage();

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '   ');

    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });

  it('다음을 누르면 이름, 이모지, 닉네임으로 그룹을 만들고, 만든 그룹을 들고 멤버 초대 화면으로 간다', async () => {
    const room = {
      roomId: 'room-1',
      name: '우3기',
      emoji: '🐣',
      myNickname: '셀린',
      memberCount: 1,
      maxMembers: 10,
      inviteCode: 'AB12CD34',
      inviteUrl: 'https://omica.app/i/AB12CD34',
      createdAt: '2026-12-11T03:00:00Z',
    };
    vi.mocked(servCreateRoom).mockResolvedValue(room);
    renderNicknamePage();

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '셀린');
    await userEvent.click(screen.getByRole('button', { name: '다음' }));

    expect(servCreateRoom).toHaveBeenCalledWith({ name: '우3기', emoji: '🐣', nickname: '셀린' });
    expect(await screen.findByText('멤버 초대 화면')).toBeInTheDocument();
    expect(useGroupCreateStore.getState().createdRoom).toEqual(room);
  });

  it('그룹을 만들지 못하면 닉네임 화면에 남아 실패를 알린다', async () => {
    vi.mocked(servCreateRoom).mockRejectedValue(new ApiError(500, ''));
    renderNicknamePage();

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '셀린');
    await userEvent.click(screen.getByRole('button', { name: '다음' }));

    expect(await screen.findByRole('status')).toHaveTextContent(/./);
    expect(screen.queryByText('멤버 초대 화면')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: '닉네임' })).toHaveValue('셀린');
  });

  it('이름이나 이모지가 없으면(새로고침 등) 그룹 만들기 처음으로 돌려보낸다', () => {
    useGroupCreateStore.setState({ name: '', emoji: null, nickname: '' });

    renderNicknamePage();

    expect(screen.getByText('그룹 이름 화면')).toBeInTheDocument();
  });

  it('8자를 넘게 입력하면 앞 8자만 남는다', async () => {
    renderNicknamePage();
    const input = screen.getByRole('textbox', { name: '닉네임' });

    await userEvent.type(input, '가나다라마바사아자차');

    expect(input).toHaveValue('가나다라마바사아');
  });

  it('지우기 버튼을 누르면 입력이 비고 다음 버튼이 다시 꺼진다', async () => {
    renderNicknamePage();

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '셀린');
    await userEvent.click(screen.getByRole('button', { name: '입력 지우기' }));

    expect(screen.getByRole('textbox', { name: '닉네임' })).toHaveValue('');
    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });
});
