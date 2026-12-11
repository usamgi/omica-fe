import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { servAgreeTerms } from '@/services/members/member-services';
import { ApiError } from '@/shared/api/api-fetch';
import { createMutationCache } from '@/shared/api/mutation-cache';
import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { TERMS_FROM_LOGIN_STATE } from './from-login';
import { useTermsAgreementStore } from './terms-store';
import { TermsPage } from './TermsPage';

vi.mock('@/services/members/member-services', () => ({ servAgreeTerms: vi.fn() }));

function renderTerms(state?: unknown) {
  const queryClient = new QueryClient({
    mutationCache: createMutationCache(),
    defaultOptions: { mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[{ pathname: '/terms', state }]}>
        <Routes>
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/login" element={<p>로그인 화면</p>} />
          <Route path="/profile-setup" element={<p>프로필 설정 화면</p>} />
        </Routes>
        <Toast />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('TermsPage', () => {
  beforeEach(() => {
    useTermsAgreementStore.setState({ agreed: [] });
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.mocked(servAgreeTerms).mockReset();
  });

  it('모두 동의를 누르면 항목이 전부 체크되고, 다시 누르면 전부 풀린다', async () => {
    renderTerms();
    const all = screen.getByRole('checkbox', { name: '모두 동의 (선택 정보 포함)' });

    await userEvent.click(all);
    expect(screen.getAllByRole('checkbox')).toHaveLength(5);
    screen.getAllByRole('checkbox').forEach((box) => expect(box).toBeChecked());

    await userEvent.click(all);
    screen.getAllByRole('checkbox').forEach((box) => expect(box).not.toBeChecked());
  });

  it('필수 3개를 모두 체크해야 다음이 눌리고, 누르면 동의를 저장한 뒤 프로필 설정으로 간다', async () => {
    vi.mocked(servAgreeTerms).mockResolvedValue();
    renderTerms();
    const next = screen.getByRole('button', { name: '다음' });

    await userEvent.click(screen.getByRole('checkbox', { name: '만 14세 이상입니다. (필수)' }));
    await userEvent.click(screen.getByRole('checkbox', { name: '서비스 이용약관에 동의 (필수)' }));
    expect(next).toBeDisabled();

    await userEvent.click(
      screen.getByRole('checkbox', { name: '개인정보 수집 및 이용에 동의 (필수)' }),
    );
    expect(next).toBeEnabled();
    expect(screen.getByRole('checkbox', { name: '모두 동의 (선택 정보 포함)' })).not.toBeChecked();

    await userEvent.click(next);
    expect(servAgreeTerms).toHaveBeenCalledWith({
      ageOver14: true,
      serviceTerms: true,
      privacy: true,
      marketing: false,
    });
    expect(await screen.findByText('프로필 설정 화면')).toBeInTheDocument();
  });

  it('모두 동의하고 다음을 누르면 마케팅 동의도 함께 보낸다', async () => {
    vi.mocked(servAgreeTerms).mockResolvedValue();
    renderTerms();

    await userEvent.click(screen.getByRole('checkbox', { name: '모두 동의 (선택 정보 포함)' }));
    await userEvent.click(screen.getByRole('button', { name: '다음' }));

    expect(servAgreeTerms).toHaveBeenCalledWith({
      ageOver14: true,
      serviceTerms: true,
      privacy: true,
      marketing: true,
    });
  });

  it('저장에 실패하면 약관 화면에 남아 실패를 알린다', async () => {
    vi.mocked(servAgreeTerms).mockRejectedValue(new ApiError(500, ''));
    renderTerms();

    await userEvent.click(screen.getByRole('checkbox', { name: '모두 동의 (선택 정보 포함)' }));
    await userEvent.click(screen.getByRole('button', { name: '다음' }));

    expect(await screen.findByRole('status')).toHaveTextContent(/./);
    expect(screen.queryByText('프로필 설정 화면')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '서비스 이용 약관' })).toBeInTheDocument();
  });

  it('항목을 하나 풀면 모두 동의 체크도 풀린다', async () => {
    renderTerms();
    const all = screen.getByRole('checkbox', { name: '모두 동의 (선택 정보 포함)' });

    await userEvent.click(all);
    await userEvent.click(
      screen.getByRole('checkbox', { name: '광고 및 마케팅 수신에 동의 (선택)' }),
    );

    expect(all).not.toBeChecked();
    expect(screen.getByRole('button', { name: '다음' })).toBeEnabled();
  });

  it('만 14세 항목에는 약관 상세로 가는 링크가 없다', () => {
    renderTerms();

    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/terms/service',
      '/terms/privacy',
      '/terms/marketing',
    ]);
    expect(screen.getByRole('link', { name: '서비스 이용 약관 자세히 보기' })).toHaveAttribute(
      'href',
      '/terms/service',
    );
  });

  it('뒤로 가기를 누르면 로그인으로 돌아간다', async () => {
    renderTerms();

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('로그인 화면')).toBeInTheDocument();
  });

  it('로그인에서 왔을 때만 로그인 완료 토스트를 띄운다', () => {
    vi.useFakeTimers();
    renderTerms(TERMS_FROM_LOGIN_STATE);

    expect(screen.getByRole('status')).toHaveTextContent('로그인이 완료되었어요');
  });

  it('로그인에서 온 게 아니면 토스트를 띄우지 않는다', () => {
    renderTerms();

    act(() => {});
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });
});
