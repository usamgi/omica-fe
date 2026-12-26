import { QueryClientProvider } from '@tanstack/react-query';
import { render as renderUi, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { isFromLogin } from '@/pages/terms/from-login';
import { createQueryClient } from '@/shared/api/query-client';
import { redirectTo } from '@/shared/lib/redirect-to';

import { LoginPage } from './LoginPage';

vi.mock('@/shared/lib/redirect-to', () => ({ redirectTo: vi.fn() }));

/** 약관 동의 자리에서 로그인 직후로 넘어왔는지만 보여 준다 */
function TermsStateProbe() {
  const { state } = useLocation();
  return <p>약관 동의: {isFromLogin(state) ? '로그인 직후' : '그냥 들어옴'}</p>;
}

const render = (ui: ReactNode) =>
  renderUi(<QueryClientProvider client={createQueryClient()}>{ui}</QueryClientProvider>);

const renderWithRouter = (ui: ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe('LoginPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.mocked(redirectTo).mockClear();
  });

  it('iOS 앱에서는 Apple 로그인 버튼을 함께 보여 준다', () => {
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (iPhone) OmicaApp/ios' });
    renderWithRouter(<LoginPage />);

    expect(screen.getByRole('button', { name: '카카오로 계속하기' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Google로 계속하기' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Apple로 계속하기' })).toBeInTheDocument();
  });

  it('Android 앱에서는 Apple 로그인 버튼을 보여 주지 않는다', () => {
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (Linux; Android 16) OmicaApp/android' });
    renderWithRouter(<LoginPage />);

    expect(screen.getByRole('button', { name: '카카오로 계속하기' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Apple로 계속하기' })).not.toBeInTheDocument();
  });

  it('앱 밖 브라우저에서는 iPhone이어도 Apple 로그인 버튼을 보여 주지 않는다', () => {
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (iPhone) Version/26.0 Safari/604.1' });
    renderWithRouter(<LoginPage />);

    expect(screen.queryByRole('button', { name: 'Apple로 계속하기' })).not.toBeInTheDocument();
  });

  it('로그아웃하고 넘어오면 완료 팝업을 띄우고, 확인을 누르면 닫는다', async () => {
    render(
      <MemoryRouter initialEntries={[{ pathname: '/login', state: { isLoggedOut: true } }]}>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('alertdialog', { name: '로그아웃했어요' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '확인' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('이메일을 받지 못해 돌아오면 동의를 안내하는 팝업을 띄우고, 확인을 누르면 닫는다', async () => {
    render(
      <MemoryRouter initialEntries={[{ pathname: '/login', state: { isEmailRequired: true } }]}>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('alertdialog', { name: '이메일 동의가 필요해요' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '확인' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('그냥 들어오면 팝업을 띄우지 않는다', () => {
    renderWithRouter(<LoginPage />);

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it.each([
    ['카카오로 계속하기', 'kakao'],
    ['Google로 계속하기', 'google'],
  ])(
    '%s를 누르면 지금 사이트로 돌아오도록 백엔드 소셜 로그인으로 보낸다',
    async (name, provider) => {
      vi.stubEnv('VITE_API_BASE_URL', 'https://api.test');
      renderWithRouter(<LoginPage />);

      await userEvent.click(screen.getByRole('button', { name }));

      const redirect = encodeURIComponent(window.location.origin);
      expect(redirectTo).toHaveBeenCalledWith(
        `https://api.test/oauth2/authorization/${provider}?redirect=${redirect}`,
      );
    },
  );

  it('Apple을 누르면 로그인 직후임을 알리며 약관 동의로 간다', async () => {
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 (iPhone) OmicaApp/ios' });
    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/terms" element={<TermsStateProbe />} />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Apple로 계속하기' }));

    expect(screen.getByText('약관 동의: 로그인 직후')).toBeInTheDocument();
    expect(redirectTo).not.toHaveBeenCalled();
  });
});
