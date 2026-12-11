import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { isFromInviteLink } from '@/pages/group-join/invite-code';
import { pendingInvite } from '@/pages/group-join/pending-invite';
import { isAfterSignup } from '@/pages/home/after-signup';
import { useTermsAgreementStore } from '@/pages/terms/terms-store';
import { servCreateMember } from '@/services/members/member-services';
import { ApiError } from '@/shared/api/api-fetch';
import { createMutationCache } from '@/shared/api/mutation-cache';
import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { ProfileSetupPage } from './ProfileSetupPage';

vi.mock('@/services/members/member-services', () => ({ servCreateMember: vi.fn() }));

function HomeProbe() {
  return <p>홈 화면{isAfterSignup(useLocation().state) ? ' (가입 직후)' : ''}</p>;
}

function InviteConfirmProbe() {
  return <p>그룹 참여 확인 화면{isFromInviteLink(useLocation().state) ? ' (초대 링크)' : ''}</p>;
}

function renderProfileSetup() {
  const queryClient = new QueryClient({
    mutationCache: createMutationCache(),
    defaultOptions: { mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/terms', '/profile-setup']} initialIndex={1}>
        <Routes>
          <Route path="/terms" element={<p>약관 동의 화면</p>} />
          <Route path="/profile-setup" element={<ProfileSetupPage />} />
          <Route path="/home" element={<HomeProbe />} />
          <Route path="/groups/join/confirm" element={<InviteConfirmProbe />} />
        </Routes>
        <Toast />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ProfileSetupPage', () => {
  beforeEach(() => {
    useTermsAgreementStore.setState({ agreed: ['age', 'service', 'privacy'] });
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  });

  afterEach(() => {
    vi.mocked(servCreateMember).mockReset();
    sessionStorage.clear();
  });

  it('뒤로 가기를 누르면 약관 동의로 돌아간다', async () => {
    renderProfileSetup();

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('약관 동의 화면')).toBeInTheDocument();
  });

  it('닉네임을 입력하기 전에는 다음 버튼을 누를 수 없다', () => {
    renderProfileSetup();

    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });

  it('빈칸만 입력하면 다음 버튼을 누를 수 없다', async () => {
    renderProfileSetup();

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '   ');

    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });

  it('다음을 누르면 닉네임과 약관 동의를 함께 보내 가입을 마치고, 방 추가 시트를 띄우도록 홈으로 간다', async () => {
    vi.mocked(servCreateMember).mockResolvedValue('created');
    useTermsAgreementStore.setState({ agreed: ['age', 'service', 'privacy', 'marketing'] });
    renderProfileSetup();

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '셀린');
    await userEvent.click(screen.getByRole('button', { name: '다음' }));

    expect(servCreateMember).toHaveBeenCalledWith({
      nickname: '셀린',
      language: 'ko',
      terms: { age: true, service: true, privacy: true, marketing: true },
    });
    expect(await screen.findByText('홈 화면 (가입 직후)')).toBeInTheDocument();
  });

  it('초대 링크로 들어와 가입했으면 방 추가 시트 대신 그 그룹 참여 확인으로 간다', async () => {
    vi.mocked(servCreateMember).mockResolvedValue('created');
    pendingInvite.save('AB12CD34');
    renderProfileSetup();

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '셀린');
    await userEvent.click(screen.getByRole('button', { name: '다음' }));

    expect(await screen.findByText('그룹 참여 확인 화면 (초대 링크)')).toBeInTheDocument();
  });

  it('마케팅에 동의하지 않았으면 marketing을 false로 보낸다', async () => {
    vi.mocked(servCreateMember).mockResolvedValue('created');
    renderProfileSetup();

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '셀린');
    await userEvent.click(screen.getByRole('button', { name: '다음' }));

    expect(servCreateMember).toHaveBeenCalledWith(
      expect.objectContaining({
        terms: { age: true, service: true, privacy: true, marketing: false },
      }),
    );
  });

  it('이미 가입한 계정이면 실패를 알리지 않고, 방 추가 시트 없이 홈으로 간다', async () => {
    vi.mocked(servCreateMember).mockResolvedValue('exists');
    renderProfileSetup();

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '셀린');
    await userEvent.click(screen.getByRole('button', { name: '다음' }));

    expect(await screen.findByText('홈 화면')).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('약관 동의가 없으면(새로고침 등) 약관 동의로 돌려보낸다', () => {
    useTermsAgreementStore.setState({ agreed: [] });

    renderProfileSetup();

    expect(screen.getByText('약관 동의 화면')).toBeInTheDocument();
  });

  it('가입에 실패하면 프로필 설정에 남아 실패를 알린다', async () => {
    vi.mocked(servCreateMember).mockRejectedValue(new ApiError(500, ''));
    renderProfileSetup();

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '셀린');
    await userEvent.click(screen.getByRole('button', { name: '다음' }));

    expect(await screen.findByRole('status')).toHaveTextContent(/./);
    expect(screen.queryByText(/홈 화면/)).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: '닉네임' })).toHaveValue('셀린');
  });

  it('8자를 넘게 입력하면 앞 8자만 남는다', async () => {
    renderProfileSetup();
    const input = screen.getByRole('textbox', { name: '닉네임' });

    await userEvent.type(input, '가나다라마바사아자차');

    expect(input).toHaveValue('가나다라마바사아');
  });

  it('지우기 버튼을 누르면 입력이 비고 다음 버튼이 다시 꺼진다', async () => {
    renderProfileSetup();

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '셀린');
    await userEvent.click(screen.getByRole('button', { name: '입력 지우기' }));

    expect(screen.getByRole('textbox', { name: '닉네임' })).toHaveValue('');
    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });
});
