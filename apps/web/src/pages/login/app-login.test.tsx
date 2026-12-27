import { APP_LOGIN_EVENT, type AppLoginEvent, type AppLoginRequest } from '@mission/shared';
import { QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useTermsAgreementStore } from '@/pages/terms/terms-store';
import { ApiError } from '@/shared/api/api-fetch';
import { loginWithProviderToken, type LoginResult } from '@/shared/api/auth-api';
import { createQueryClient } from '@/shared/api/query-client';
import { tokenStorage } from '@/shared/auth/token-storage';
import { redirectTo } from '@/shared/lib/redirect-to';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { LoginPage } from './LoginPage';

vi.mock('@/shared/lib/redirect-to', () => ({ redirectTo: vi.fn() }));
vi.mock('@/shared/api/auth-api', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  loginWithProviderToken: vi.fn(),
}));

const NATIVE_LOGIN_APP = 'Mozilla/5.0 (Linux; Android 16) OmicaApp/android OmicaNativeLogin';
const APPLE_LOGIN_APP = 'Mozilla/5.0 (iPhone) OmicaApp/ios OmicaAppleLogin';

const LOGIN_RESULT: LoginResult = {
  accessToken: 'access-1',
  refreshToken: 'refresh-1',
  isNewMember: false,
  memberId: 'm1',
  signupStep: 'DONE',
  rejoinAvailableAt: null,
};

let requests: AppLoginRequest[];

function renderLogin() {
  const queryClient = createQueryClient();
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/home" element={<p>홈</p>} />
          <Route path="/terms" element={<p>약관 동의</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return queryClient;
}

const pressKakao = () => userEvent.click(screen.getByRole('button', { name: '카카오로 계속하기' }));

const sendFromApp = (detail: AppLoginEvent) =>
  act(() => window.dispatchEvent(new CustomEvent(APP_LOGIN_EVENT, { detail })));

const kakaoSuccess = (session: string): AppLoginEvent => ({
  session,
  type: 'success',
  provider: 'kakao',
  accessToken: 'kakao-token',
});

describe('앱의 네이티브 로그인', () => {
  beforeEach(() => {
    requests = [];
    vi.stubGlobal('navigator', { userAgent: NATIVE_LOGIN_APP });
    window.ReactNativeWebView = {
      postMessage: (message) => requests.push(JSON.parse(message) as AppLoginRequest),
    };
    let now = 0;
    vi.spyOn(Date, 'now').mockImplementation(() => ++now);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.mocked(loginWithProviderToken).mockReset();
    vi.mocked(redirectTo).mockReset();
    delete window.ReactNativeWebView;
    tokenStorage.clear();
    useToastStore.setState({ message: '' });
    useTermsAgreementStore.setState(useTermsAgreementStore.getInitialState());
  });

  it.each([
    ['카카오로 계속하기', 'kakao'],
    ['Google로 계속하기', 'google'],
  ])('%s를 누르면 페이지를 옮기지 않고 앱에 로그인을 요청한다', async (name, provider) => {
    renderLogin();

    await userEvent.click(screen.getByRole('button', { name }));

    expect(requests).toEqual([{ type: 'social-login', session: expect.any(String), provider }]);
    expect(redirectTo).not.toHaveBeenCalled();
  });

  it('네이티브 로그인이 없는 이전 앱에서는 백엔드 소셜 로그인으로 보낸다', async () => {
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 OmicaApp/android' });
    renderLogin();

    await pressKakao();

    expect(requests).toEqual([]);
    expect(redirectTo).toHaveBeenCalledOnce();
  });

  it('카카오 토큰을 받으면 우리 토큰으로 바꿔 저장하고 홈으로 보낸다', async () => {
    vi.mocked(loginWithProviderToken).mockResolvedValueOnce(LOGIN_RESULT);
    renderLogin();
    await pressKakao();

    sendFromApp(kakaoSuccess(requests[0].session));

    expect(await screen.findByText('홈')).toBeInTheDocument();
    expect(vi.mocked(loginWithProviderToken).mock.calls[0][0]).toEqual({
      provider: 'kakao',
      accessToken: 'kakao-token',
    });
    expect(tokenStorage.getAccessToken()).toBe('access-1');
  });

  it('구글 새 회원이면 ID 토큰을 보내고 약관 동의로 보낸다', async () => {
    vi.mocked(loginWithProviderToken).mockResolvedValueOnce({ ...LOGIN_RESULT, isNewMember: true });
    renderLogin();
    await userEvent.click(screen.getByRole('button', { name: 'Google로 계속하기' }));

    sendFromApp({
      session: requests[0].session,
      type: 'success',
      provider: 'google',
      idToken: 'google-token',
    });

    expect(await screen.findByText('약관 동의')).toBeInTheDocument();
    expect(vi.mocked(loginWithProviderToken).mock.calls[0][0]).toEqual({
      provider: 'google',
      idToken: 'google-token',
    });
  });

  it('Apple을 누르면 앱에 요청하고, 받은 두 값을 백엔드에 보내 로그인한다', async () => {
    vi.stubGlobal('navigator', { userAgent: APPLE_LOGIN_APP });
    vi.mocked(loginWithProviderToken).mockResolvedValueOnce(LOGIN_RESULT);
    renderLogin();
    await userEvent.click(screen.getByRole('button', { name: 'Apple로 계속하기' }));

    expect(requests).toEqual([
      { type: 'social-login', session: expect.any(String), provider: 'apple' },
    ]);
    sendFromApp({
      session: requests[0].session,
      type: 'success',
      provider: 'apple',
      identityToken: 'apple-token',
      authorizationCode: 'apple-code',
    });

    expect(await screen.findByText('홈')).toBeInTheDocument();
    expect(vi.mocked(loginWithProviderToken).mock.calls[0][0]).toEqual({
      provider: 'apple',
      identityToken: 'apple-token',
      authorizationCode: 'apple-code',
    });
  });

  it('로그인하면 지난 계정의 캐시와 약관 동의를 비운다', async () => {
    vi.mocked(loginWithProviderToken).mockResolvedValueOnce(LOGIN_RESULT);
    const queryClient = renderLogin();
    queryClient.setQueryData(['members', 'me'], { nickname: '지난 계정' });
    useTermsAgreementStore.getState().toggleAll();
    await pressKakao();

    sendFromApp(kakaoSuccess(requests[0].session));

    expect(await screen.findByText('홈')).toBeInTheDocument();
    expect(queryClient.getQueryData(['members', 'me'])).toBeUndefined();
    expect(useTermsAgreementStore.getState().agreed).toEqual([]);
  });

  it.each([
    ['cancelled', '로그인을 취소했어요'],
    ['failed', '로그인하지 못했어요. 다시 시도해 주세요'],
  ] as const)('앱이 %s를 알리면 그에 맞게 안내한다', async (type, message) => {
    renderLogin();
    await pressKakao();

    sendFromApp({ session: requests[0].session, type, provider: 'kakao' });

    expect(useToastStore.getState().message).toBe(message);
    expect(loginWithProviderToken).not.toHaveBeenCalled();
  });

  it('다시 요청한 뒤 늦게 온 앞선 요청의 취소는 알리지 않는다', async () => {
    renderLogin();
    await pressKakao();
    await pressKakao();

    sendFromApp({ session: requests[0].session, type: 'cancelled', provider: 'kakao' });

    expect(requests[1].session).not.toBe(requests[0].session);
    expect(useToastStore.getState().message).toBe('');
  });

  it('두 번 눌러 앞선 요청이 성공해도 로그인한다', async () => {
    vi.mocked(loginWithProviderToken).mockResolvedValueOnce(LOGIN_RESULT);
    renderLogin();
    await pressKakao();
    await pressKakao();

    sendFromApp(kakaoSuccess(requests[0].session));

    expect(await screen.findByText('홈')).toBeInTheDocument();
  });

  it('요청하지 않았는데 온 토큰은 백엔드에 보내지 않는다', () => {
    renderLogin();

    sendFromApp(kakaoSuccess('unknown'));

    expect(loginWithProviderToken).not.toHaveBeenCalled();
  });

  it('이메일을 받지 못했으면 토스트 대신 이메일 동의를 안내한다', async () => {
    vi.mocked(loginWithProviderToken).mockRejectedValueOnce(
      new ApiError(400, '이메일 필요', { code: 'EMAIL_REQUIRED' }),
    );
    renderLogin();
    await pressKakao();

    sendFromApp(kakaoSuccess(requests[0].session));

    expect(
      await screen.findByRole('alertdialog', { name: '이메일 동의가 필요해요' }),
    ).toBeInTheDocument();
    expect(useToastStore.getState().message).toBe('');
  });

  it.each([
    ['정지된 계정이면 서버 문구로', 403, 'ACCOUNT_SUSPENDED', '이용이 정지된 계정입니다.'],
    [
      '서버 장애면 로그인 실패로',
      503,
      'DEPENDENCY_UNAVAILABLE',
      '로그인하지 못했어요. 다시 시도해 주세요',
    ],
  ] as const)('%s 알리고 토큰을 저장하지 않는다', async (_, status, code, message) => {
    vi.mocked(loginWithProviderToken).mockRejectedValueOnce(
      new ApiError(status, '이용이 정지된 계정입니다.', { code }),
    );
    renderLogin();
    await pressKakao();

    sendFromApp(kakaoSuccess(requests[0].session));

    await vi.waitFor(() => expect(useToastStore.getState().message).toBe(message));
    expect(tokenStorage.getRefreshToken()).toBeNull();
  });
});
