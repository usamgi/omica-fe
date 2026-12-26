import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { isFromInviteLink } from '@/pages/group-join/invite-code';
import { pendingInvite } from '@/pages/group-join/pending-invite';
import type { LoginPageState } from '@/pages/login/login-state';
import { isFromLogin } from '@/pages/terms/from-login';
import { useIsFirstScreen } from '@/shared/hooks/use-go-back';
import { ApiError } from '@/shared/api/api-fetch';
import { exchangeLoginCode, type LoginResult } from '@/shared/api/auth-api';
import { createQueryClient } from '@/shared/api/query-client';
import { tokenStorage } from '@/shared/auth/token-storage';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { OAuthCallbackPage } from './OAuthCallbackPage';

vi.mock('@/shared/api/auth-api', () => ({ exchangeLoginCode: vi.fn() }));

const LOGIN_RESULT: LoginResult = {
  accessToken: 'access-1',
  refreshToken: 'refresh-1',
  isNewMember: true,
  memberId: 'm1',
  signupStep: 'TERMS',
  rejoinAvailableAt: null,
};

function TermsProbe() {
  const { state } = useLocation();
  return <p>약관 동의: {isFromLogin(state) ? '로그인 직후' : '그냥 들어옴'}</p>;
}

function LoginProbe() {
  const state = useLocation().state as LoginPageState | null;
  return <p>로그인{state?.isEmailRequired ? ' (이메일 동의 안내)' : ''}</p>;
}

function SettingsProbe() {
  return <p>설정{useIsFirstScreen() ? ' (첫 화면)' : ''}</p>;
}

function InviteConfirmProbe() {
  return <p>그룹 참여 확인{isFromInviteLink(useLocation().state) ? ' (초대 링크)' : ''}</p>;
}

function renderAt(path: string) {
  render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/oauth/callback" element={<OAuthCallbackPage />} />
          <Route path="/terms" element={<TermsProbe />} />
          <Route path="/home" element={<p>홈</p>} />
          <Route path="/login" element={<LoginProbe />} />
          <Route path="/settings" element={<SettingsProbe />} />
          <Route path="/groups/join/confirm" element={<InviteConfirmProbe />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('OAuthCallbackPage', () => {
  afterEach(() => {
    vi.mocked(exchangeLoginCode).mockReset();
    tokenStorage.clear();
    sessionStorage.clear();
    useToastStore.setState({ message: '' });
  });

  it('새 회원이면 코드를 토큰으로 바꿔 저장하고 로그인 직후로 약관 동의에 보낸다', async () => {
    vi.mocked(exchangeLoginCode).mockResolvedValueOnce(LOGIN_RESULT);

    renderAt('/oauth/callback?code=login-code');

    expect(await screen.findByText('약관 동의: 로그인 직후')).toBeInTheDocument();
    expect(exchangeLoginCode).toHaveBeenCalledExactlyOnceWith('login-code');
    expect(tokenStorage.getAccessToken()).toBe('access-1');
    expect(tokenStorage.getRefreshToken()).toBe('refresh-1');
  });

  it('기존 회원이면 홈으로 보낸다', async () => {
    vi.mocked(exchangeLoginCode).mockResolvedValueOnce({ ...LOGIN_RESULT, isNewMember: false });

    renderAt('/oauth/callback?code=login-code');

    expect(await screen.findByText('홈')).toBeInTheDocument();
  });

  it('초대 링크로 들어와 로그인한 기존 회원이면 홈 대신 그룹 참여 확인으로 보낸다', async () => {
    vi.mocked(exchangeLoginCode).mockResolvedValueOnce({ ...LOGIN_RESULT, isNewMember: false });
    pendingInvite.save('AB12CD34');

    renderAt('/oauth/callback?code=login-code');

    expect(await screen.findByText('그룹 참여 확인 (초대 링크)')).toBeInTheDocument();
    expect(pendingInvite.takeConfirmPath()).toBeNull();
  });

  it('코드 교환에 실패하면 토큰을 저장하지 않고 안내와 함께 로그인으로 돌려보낸다', async () => {
    vi.mocked(exchangeLoginCode).mockRejectedValueOnce(new ApiError(400, '만료된 코드'));

    renderAt('/oauth/callback?code=expired');

    expect(await screen.findByText('로그인')).toBeInTheDocument();
    expect(useToastStore.getState().message).toBe('로그인하지 못했어요. 다시 시도해 주세요');
    expect(tokenStorage.getRefreshToken()).toBeNull();
  });

  it('주소에 코드가 없으면 백엔드를 부르지 않고 로그인으로 돌려보낸다', async () => {
    renderAt('/oauth/callback');

    expect(await screen.findByText('로그인')).toBeInTheDocument();
    expect(exchangeLoginCode).not.toHaveBeenCalled();
  });

  it('이메일을 받지 못했으면 토큰을 교환하지 않고 이메일 동의를 안내하러 로그인으로 보낸다', async () => {
    renderAt('/oauth/callback?error=email_required');

    expect(await screen.findByText('로그인 (이메일 동의 안내)')).toBeInTheDocument();
    expect(exchangeLoginCode).not.toHaveBeenCalled();
    expect(useToastStore.getState().message).toBe('');
  });

  it('사용자가 로그인을 취소했으면 취소했다고 알린다', async () => {
    renderAt('/oauth/callback?error=access_denied');

    expect(await screen.findByText('로그인')).toBeInTheDocument();
    expect(useToastStore.getState().message).toBe('로그인을 취소했어요');
    expect(exchangeLoginCode).not.toHaveBeenCalled();
  });

  it('그 밖의 오류면 코드가 함께 와도 교환하지 않고 다시 시도하라고 알린다', async () => {
    renderAt('/oauth/callback?error=login_failed&code=login-code');

    expect(await screen.findByText('로그인')).toBeInTheDocument();
    expect(useToastStore.getState().message).toBe('로그인하지 못했어요. 다시 시도해 주세요');
    expect(exchangeLoginCode).not.toHaveBeenCalled();
  });

  describe('계정 추가 연동에서 돌아오면', () => {
    it('연동했으면 로그인 토큰은 그대로 두고 설정으로 돌아가 연동했다고 알린다', async () => {
      tokenStorage.save({ accessToken: 'access-1', refreshToken: 'refresh-1' });

      renderAt('/oauth/callback?linkResult=SUCCESS&provider=KAKAO');

      expect(await screen.findByText('설정 (첫 화면)')).toBeInTheDocument();
      expect(useToastStore.getState().message).toBe('카카오 계정을 연동했어요');
      expect(exchangeLoginCode).not.toHaveBeenCalled();
      expect(tokenStorage.getRefreshToken()).toBe('refresh-1');
    });

    it('다른 계정에 이미 연결된 소셜 계정이면 그렇다고 알린다', async () => {
      renderAt('/oauth/callback?linkResult=ALREADY_LINKED&provider=GOOGLE');

      expect(await screen.findByText('설정 (첫 화면)')).toBeInTheDocument();
      expect(useToastStore.getState().message).toBe('이미 다른 계정에 연결된 구글 계정이에요');
    });

    it('연동하지 못했으면 다시 시도하라고 알린다', async () => {
      renderAt('/oauth/callback?linkResult=FAILED&provider=KAKAO');

      expect(await screen.findByText('설정 (첫 화면)')).toBeInTheDocument();
      expect(useToastStore.getState().message).toBe('계정을 연동하지 못했어요. 다시 시도해 주세요');
    });

    it('이메일을 받지 못해 연동하지 못했으면 이메일 동의가 필요하다고 알린다', async () => {
      renderAt('/oauth/callback?error=email_required&linkResult=FAILED&provider=KAKAO');

      expect(await screen.findByText('설정 (첫 화면)')).toBeInTheDocument();
      expect(useToastStore.getState().message).toBe('이메일 제공에 동의해야 연동할 수 있어요');
    });
  });
});
