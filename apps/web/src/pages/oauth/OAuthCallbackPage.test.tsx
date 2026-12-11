import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { isFromInviteLink } from '@/pages/group-join/invite-code';
import { pendingInvite } from '@/pages/group-join/pending-invite';
import { isFromLogin } from '@/pages/terms/from-login';
import { ApiError } from '@/shared/api/api-fetch';
import { exchangeLoginCode, type LoginResult } from '@/shared/api/auth-api';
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

function InviteConfirmProbe() {
  return <p>그룹 참여 확인{isFromInviteLink(useLocation().state) ? ' (초대 링크)' : ''}</p>;
}

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/oauth/callback" element={<OAuthCallbackPage />} />
        <Route path="/terms" element={<TermsProbe />} />
        <Route path="/home" element={<p>홈</p>} />
        <Route path="/login" element={<p>로그인</p>} />
        <Route path="/groups/join/confirm" element={<InviteConfirmProbe />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('OAuthCallbackPage', () => {
  afterEach(() => {
    vi.mocked(exchangeLoginCode).mockReset();
    tokenStorage.clear();
    sessionStorage.clear();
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
});
