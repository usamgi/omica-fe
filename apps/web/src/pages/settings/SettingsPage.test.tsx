import { APP_LOGIN_EVENT, type AppLoginEvent, type AppLoginRequest } from '@mission/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, type MemoryRouterProps } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LoginPage } from '@/pages/login/LoginPage';
import { TermDetailPage } from '@/pages/terms/TermDetailPage';
import {
  servCreateLinkToken,
  servDeleteSocialAccount,
  servLinkAppSocialAccount,
  servGetNotificationSettings,
  servGetSocialAccounts,
  servUpdateNotificationSettings,
} from '@/services/members/member-services';
import type { SocialAccountResponse } from '@/services/members/member-types';
import { servGetBlockedMembers } from '@/services/blocks/block-services';
import { ApiError } from '@/shared/api/api-fetch';
import { createMutationCache } from '@/shared/api/mutation-cache';
import { tokenStorage } from '@/shared/auth/token-storage';
import { recentEmojiStorage } from '@/shared/stores/recent-emoji-storage';
import { redirectTo } from '@/shared/lib/redirect-to';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { SettingsPage } from './SettingsPage';
import { WithdrawPage } from './withdraw';

vi.mock('@/services/blocks/block-services', () => ({
  servGetBlockedMembers: vi.fn(() => Promise.resolve([])),
  servDeleteBlock: vi.fn(),
}));

vi.mock('@/services/members/member-services', () => ({
  servGetNotificationSettings: vi.fn(),
  servUpdateNotificationSettings: vi.fn(),
  servGetSocialAccounts: vi.fn(),
  servCreateLinkToken: vi.fn(),
  servDeleteSocialAccount: vi.fn(),
  servLinkAppSocialAccount: vi.fn(),
  servWithdraw: vi.fn(),
}));

vi.mock('@/shared/lib/redirect-to', () => ({ redirectTo: vi.fn() }));

const KAKAO: SocialAccountResponse = {
  provider: 'KAKAO',
  email: 'rudgus@gmail.com',
  linkedAt: '2026-12-01T00:00:00Z',
};
const GOOGLE: SocialAccountResponse = {
  provider: 'GOOGLE',
  email: 'rudgus@gmail.dev',
  linkedAt: '2026-12-10T00:00:00Z',
};

beforeEach(() => {
  vi.mocked(servGetNotificationSettings).mockReset().mockResolvedValue({ pushEnabled: true });
  vi.mocked(servUpdateNotificationSettings).mockReset();
  vi.mocked(servGetSocialAccounts).mockReset().mockResolvedValue([KAKAO]);
  vi.mocked(servCreateLinkToken).mockReset();
  vi.mocked(servDeleteSocialAccount).mockReset().mockResolvedValue(undefined);
  vi.mocked(redirectTo).mockReset();
  useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  tokenStorage.clear();
  delete window.ReactNativeWebView;
});

function renderSettings(
  initialEntries: MemoryRouterProps['initialEntries'] = ['/profile', '/settings'],
) {
  const queryClient = new QueryClient({
    mutationCache: createMutationCache(),
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const view = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries} initialIndex={initialEntries.length - 1}>
        <Routes>
          <Route path="/profile" element={<p>프로필 화면</p>} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/settings/withdraw" element={<WithdrawPage />} />
          <Route path="/settings/terms/:termId" element={<TermDetailPage canAgree={false} />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return { ...view, queryClient };
}

describe('SettingsPage', () => {
  it('차단 목록에 서버에서 읽은 차단한 사람 수를 보여 준다', async () => {
    vi.mocked(servGetBlockedMembers).mockResolvedValueOnce([
      {
        memberId: 'm-1',
        nickname: '민지',
        profileImageUrl: null,
        blockedAt: '2026-12-19T10:00:00+09:00',
      },
    ]);
    renderSettings();

    await waitFor(() =>
      expect(screen.getByRole('button', { name: /차단 목록/ })).toHaveTextContent('1명'),
    );
  });

  it('뒤로 가기를 누르면 들어오기 전 화면으로 돌아간다', async () => {
    renderSettings();

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('프로필 화면')).toBeInTheDocument();
  });

  it('소셜 계정 연동에서 돌아와 첫 화면으로 열렸으면 뒤로 가기로 프로필에 간다', async () => {
    renderSettings([{ pathname: '/settings', state: { isFirstScreen: true } }]);

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('프로필 화면')).toBeInTheDocument();
  });

  describe('알림', () => {
    it('서버에 저장된 값으로 스위치를 보여 주고, 읽기 전에는 스위치를 그리지 않는다', async () => {
      vi.mocked(servGetNotificationSettings).mockResolvedValue({ pushEnabled: false });
      renderSettings();
      expect(screen.queryByRole('switch')).not.toBeInTheDocument();

      expect(await screen.findByRole('switch', { name: '푸시 알림 받기' })).not.toBeChecked();
    });

    it('누르면 응답을 기다리지 않고 바뀌고, 바꾼 값을 서버에 보낸다', async () => {
      vi.mocked(servUpdateNotificationSettings).mockReturnValue(new Promise(() => {}));
      renderSettings();
      const toggle = await screen.findByRole('switch', { name: '푸시 알림 받기' });

      await userEvent.click(toggle);

      await waitFor(() => expect(toggle).not.toBeChecked());
      expect(servUpdateNotificationSettings).toHaveBeenCalledExactlyOnceWith({
        pushEnabled: false,
      });
    });

    it('저장하지 못하면 원래 값으로 되돌리고 실패를 알린다', async () => {
      vi.mocked(servUpdateNotificationSettings).mockRejectedValue(new ApiError(503, ''));
      renderSettings();
      const toggle = await screen.findByRole('switch', { name: '푸시 알림 받기' });

      await userEvent.click(toggle);

      await waitFor(() =>
        expect(useToastStore.getState().message).toBe(
          '알림 설정을 바꾸지 못했어요. 다시 시도해 주세요',
        ),
      );
      await waitFor(() => expect(toggle).toBeChecked());
    });

    it('연달아 누르면 누른 순서대로 하나씩 보내고, 먼저 보낸 요청이 실패해도 마지막에 누른 값을 지킨다', async () => {
      let failFirst: (error: Error) => void = () => {};
      vi.mocked(servUpdateNotificationSettings)
        .mockReturnValueOnce(new Promise((_resolve, reject) => (failFirst = reject)))
        .mockReturnValueOnce(new Promise(() => {}));
      renderSettings();
      const toggle = await screen.findByRole('switch', { name: '푸시 알림 받기' });

      await userEvent.click(toggle);
      await waitFor(() => expect(toggle).not.toBeChecked());
      await userEvent.click(toggle);
      await waitFor(() => expect(toggle).toBeChecked());
      await userEvent.click(toggle);
      await waitFor(() => expect(toggle).not.toBeChecked());
      expect(servUpdateNotificationSettings).toHaveBeenCalledOnce();

      failFirst(new ApiError(503, ''));

      await waitFor(() => expect(servUpdateNotificationSettings).toHaveBeenCalledTimes(2));
      expect(servUpdateNotificationSettings).toHaveBeenLastCalledWith({ pushEnabled: true });
      expect(toggle).not.toBeChecked();
    });

    it('읽지 못하면 스위치 대신 안내를 보이고, 다시 시도하면 스위치를 보여 준다', async () => {
      vi.mocked(servGetNotificationSettings).mockRejectedValueOnce(new ApiError(500, ''));
      renderSettings();

      expect(await screen.findByText('알림 설정을 불러오지 못했어요')).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: '다시 시도' }));

      expect(await screen.findByRole('switch', { name: '푸시 알림 받기' })).toBeChecked();
    });
  });

  describe('계정', () => {
    it('서버에서 연결된 계정은 이메일과 해제, 연결하지 않은 계정은 연동 버튼을 보여 준다', async () => {
      renderSettings();

      expect(await screen.findByText('rudgus@gmail.com')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '카카오 계정 해제' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '구글 계정 연동' })).toBeInTheDocument();
    });

    it('연결된 애플 계정 줄은 iOS 앱에서만 보여 준다', async () => {
      vi.mocked(servGetSocialAccounts).mockResolvedValue([KAKAO, { ...KAKAO, provider: 'APPLE' }]);
      renderSettings();
      await screen.findByRole('button', { name: '카카오 계정 해제' });
      expect(screen.queryByRole('button', { name: '애플 계정 해제' })).not.toBeInTheDocument();
      cleanup();

      vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPhone) OmicaApp/ios');
      renderSettings();

      expect(await screen.findByRole('button', { name: '애플 계정 해제' })).toBeInTheDocument();
    });

    it('이메일이 없는 연결된 계정은 계정 이름과 해제 버튼을 보여 준다', async () => {
      vi.mocked(servGetSocialAccounts).mockResolvedValue([{ ...KAKAO, email: null }]);
      renderSettings();

      expect(await screen.findByRole('button', { name: '카카오 계정 해제' })).toBeInTheDocument();
      expect(screen.getByText('카카오 계정')).toBeInTheDocument();
    });

    it('연동을 누르면 1회용 토큰을 받아 그 공급자의 소셜 로그인으로 넘어간다', async () => {
      vi.stubEnv('VITE_API_BASE_URL', 'https://api.test');
      vi.mocked(servCreateLinkToken).mockResolvedValue({ linkToken: 'tok-1', expiresIn: 300 });
      renderSettings();

      await userEvent.click(await screen.findByRole('button', { name: '구글 계정 연동' }));

      await waitFor(() => expect(redirectTo).toHaveBeenCalledOnce());
      const url = new URL(vi.mocked(redirectTo).mock.calls[0][0]);
      expect(url.origin).toBe('https://api.test');
      expect(url.pathname).toBe('/oauth2/authorization/google');
      expect(url.searchParams.get('link')).toBe('tok-1');
      expect(url.searchParams.get('redirect')).toBe(window.location.origin);
    });

    it('연동 토큰을 받지 못하면 넘어가지 않고 실패를 알린다', async () => {
      vi.mocked(servCreateLinkToken).mockRejectedValue(new ApiError(503, ''));
      renderSettings();

      await userEvent.click(await screen.findByRole('button', { name: '구글 계정 연동' }));

      await waitFor(() =>
        expect(useToastStore.getState().message).toBe(
          '계정을 연동하지 못했어요. 다시 시도해 주세요',
        ),
      );
      expect(redirectTo).not.toHaveBeenCalled();
    });

    it('iOS 앱에서 연결된 애플 계정을 해제할 수 있다', async () => {
      vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPhone) OmicaApp/ios');
      vi.mocked(servGetSocialAccounts).mockResolvedValue([KAKAO, { ...KAKAO, provider: 'APPLE' }]);
      renderSettings();

      await userEvent.click(await screen.findByRole('button', { name: '애플 계정 해제' }));
      await userEvent.click(screen.getByRole('button', { name: '해제' }));

      await waitFor(() => expect(servDeleteSocialAccount).toHaveBeenCalledWith('apple'));
    });

    it('Apple 로그인이 없는 이전 iOS 앱은 연결되지 않은 애플 줄을 보이지 않는다', async () => {
      vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPhone) OmicaApp/ios');
      renderSettings();

      expect(await screen.findByRole('button', { name: '구글 계정 연동' })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /애플 계정/ })).not.toBeInTheDocument();
    });

    describe('Apple 로그인이 있는 iOS 앱의 애플 연동', () => {
      let requests: AppLoginRequest[];

      beforeEach(() => {
        requests = [];
        vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(
          'Mozilla/5.0 (iPhone) OmicaApp/ios OmicaNativeLogin OmicaAppleLogin',
        );
        window.ReactNativeWebView = {
          postMessage: (message) => requests.push(JSON.parse(message) as AppLoginRequest),
        };
        vi.mocked(servLinkAppSocialAccount).mockReset().mockResolvedValue(undefined);
      });

      const appleSuccess = (session: string): AppLoginEvent => ({
        session,
        type: 'success',
        provider: 'apple',
        identityToken: 'apple-id-token',
        authorizationCode: 'apple-code',
      });
      const sendFromApp = (detail: AppLoginEvent) =>
        act(() => window.dispatchEvent(new CustomEvent(APP_LOGIN_EVENT, { detail })));

      it('연동을 누르면 앱의 Apple 로그인으로 받은 토큰으로 연결하고, 해제 버튼으로 바뀐다', async () => {
        vi.mocked(servGetSocialAccounts)
          .mockResolvedValueOnce([KAKAO])
          .mockResolvedValue([KAKAO, { ...KAKAO, provider: 'APPLE' }]);
        renderSettings();

        await userEvent.click(await screen.findByRole('button', { name: '애플 계정 연동' }));
        expect(requests).toEqual([
          { type: 'social-login', session: expect.any(String), provider: 'apple' },
        ]);
        sendFromApp(appleSuccess(requests[0].session));

        await waitFor(() =>
          expect(servLinkAppSocialAccount).toHaveBeenCalledWith({
            provider: 'apple',
            identityToken: 'apple-id-token',
            authorizationCode: 'apple-code',
          }),
        );
        expect(await screen.findByRole('button', { name: '애플 계정 해제' })).toBeInTheDocument();
        expect(useToastStore.getState().message).toBe('애플 계정을 연동했어요');
        expect(servCreateLinkToken).not.toHaveBeenCalled();
      });

      it('다른 회원에 연결된 애플 계정이면 연결하지 못했다고 알린다', async () => {
        vi.mocked(servLinkAppSocialAccount).mockRejectedValue(
          new ApiError(409, '', { code: 'SOCIAL_ALREADY_LINKED' }),
        );
        renderSettings();

        await userEvent.click(await screen.findByRole('button', { name: '애플 계정 연동' }));
        sendFromApp(appleSuccess(requests[0].session));

        await waitFor(() =>
          expect(useToastStore.getState().message).toBe('이미 다른 계정에 연결된 애플 계정이에요'),
        );
        expect(screen.getByRole('button', { name: '애플 계정 연동' })).toBeInTheDocument();
      });

      it('Apple 창을 닫으면 아무것도 연결하거나 알리지 않는다', async () => {
        renderSettings();

        await userEvent.click(await screen.findByRole('button', { name: '애플 계정 연동' }));
        sendFromApp({ session: requests[0].session, type: 'cancelled', provider: 'apple' });

        expect(servLinkAppSocialAccount).not.toHaveBeenCalled();
        expect(useToastStore.getState().message).toBe('');
      });
    });

    it('해제를 누르면 확인을 묻고, 해제하면 연결을 끊고 연동 버튼으로 바뀐다', async () => {
      vi.mocked(servGetSocialAccounts)
        .mockResolvedValueOnce([KAKAO, GOOGLE])
        .mockResolvedValue([KAKAO]);
      renderSettings();

      await userEvent.click(await screen.findByRole('button', { name: '구글 계정 해제' }));
      const dialog = screen.getByRole('alertdialog', { name: '구글 계정 연결을 해제할까요?' });
      await userEvent.click(within(dialog).getByRole('button', { name: '해제' }));

      expect(servDeleteSocialAccount).toHaveBeenCalledExactlyOnceWith('google');
      expect(await screen.findByRole('button', { name: '구글 계정 연동' })).toBeInTheDocument();
      expect(useToastStore.getState().message).toBe('구글 계정 연결을 해제했어요');
    });

    it('해제 확인에서 취소하면 연결을 그대로 둔다', async () => {
      vi.mocked(servGetSocialAccounts).mockResolvedValue([KAKAO, GOOGLE]);
      renderSettings();

      await userEvent.click(await screen.findByRole('button', { name: '구글 계정 해제' }));
      const dialog = screen.getByRole('alertdialog', { name: '구글 계정 연결을 해제할까요?' });
      await userEvent.click(within(dialog).getByRole('button', { name: '취소' }));

      expect(servDeleteSocialAccount).not.toHaveBeenCalled();
      expect(screen.getByRole('button', { name: '구글 계정 해제' })).toBeInTheDocument();
    });

    it('연결된 계정이 하나뿐이면 확인 없이 해제할 수 없다고 알린다', async () => {
      renderSettings();

      await userEvent.click(await screen.findByRole('button', { name: '카카오 계정 해제' }));

      expect(useToastStore.getState().message).toBe('마지막 남은 로그인 계정은 해제할 수 없어요');
      expect(
        screen.queryByRole('alertdialog', { name: /연결을 해제할까요/ }),
      ).not.toBeInTheDocument();
      expect(servDeleteSocialAccount).not.toHaveBeenCalled();
    });

    it('서버가 마지막 계정이라 거절하면 그렇다고 알리고 연결을 그대로 둔다', async () => {
      vi.mocked(servGetSocialAccounts).mockResolvedValue([KAKAO, GOOGLE]);
      vi.mocked(servDeleteSocialAccount).mockRejectedValue(
        new ApiError(409, '마지막 연결 계정은 해제할 수 없습니다.', {
          code: 'LAST_SOCIAL_ACCOUNT',
        }),
      );
      renderSettings();

      await userEvent.click(await screen.findByRole('button', { name: '구글 계정 해제' }));
      const dialog = screen.getByRole('alertdialog', { name: '구글 계정 연결을 해제할까요?' });
      await userEvent.click(within(dialog).getByRole('button', { name: '해제' }));

      await waitFor(() =>
        expect(useToastStore.getState().message).toBe('마지막 남은 로그인 계정은 해제할 수 없어요'),
      );
      expect(screen.getByRole('button', { name: '구글 계정 해제' })).toBeInTheDocument();
    });

    it('계정을 읽지 못하면 안내를 보이고, 다시 시도하면 계정을 보여 준다', async () => {
      vi.mocked(servGetSocialAccounts).mockRejectedValueOnce(new ApiError(500, ''));
      renderSettings();

      await userEvent.click(await screen.findByRole('button', { name: '다시 시도' }));

      expect(await screen.findByText('rudgus@gmail.com')).toBeInTheDocument();
      expect(screen.queryByText('계정을 불러오지 못했어요')).not.toBeInTheDocument();
    });

    it('다시 해도 같은 실패면 이유만 알리고 다시 시도 버튼을 보이지 않는다', async () => {
      vi.mocked(servGetSocialAccounts).mockRejectedValue(
        new ApiError(403, '접근 권한이 없습니다.', { code: 'FORBIDDEN' }),
      );
      renderSettings();

      expect(await screen.findByText('계정을 불러오지 못했어요')).toBeInTheDocument();
      expect(screen.getByText('접근 권한이 없습니다.')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: '다시 시도' })).not.toBeInTheDocument();
    });
  });

  it('로그아웃 팝업에서 취소를 누르면 팝업만 닫히고 설정에 남는다', async () => {
    renderSettings();

    await userEvent.click(screen.getByRole('button', { name: '로그아웃' }));
    expect(screen.getByRole('alertdialog', { name: '로그아웃할까요?' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '취소' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '설정' })).toBeInTheDocument();
  });

  it('로그아웃하면 서버에 refresh 토큰을 보내고, 요청이 실패해도 토큰을 지우고 로그인 화면으로 간다', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', fetchMock);
    tokenStorage.save({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    renderSettings();

    await userEvent.click(screen.getByRole('button', { name: '로그아웃' }));
    const dialog = screen.getByRole('alertdialog', { name: '로그아웃할까요?' });
    await userEvent.click(within(dialog).getByRole('button', { name: '로그아웃' }));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toMatch(/\/api\/v1\/auth\/logout$/);
    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe(JSON.stringify({ refreshToken: 'refresh-1' }));
    expect(screen.getByRole('alertdialog', { name: '로그아웃했어요' })).toBeInTheDocument();
    expect(tokenStorage.getRefreshToken()).toBeNull();
  });

  it('로그아웃 팝업에서 로그아웃을 누르면 토큰과 화면 데이터를 지우고 로그인 화면으로 가서 완료 팝업을 띄운다', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 204 })));
    tokenStorage.save({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    const { queryClient } = renderSettings();
    await screen.findByRole('switch', { name: '푸시 알림 받기' });

    await userEvent.click(screen.getByRole('button', { name: '로그아웃' }));
    const dialog = screen.getByRole('alertdialog', { name: '로그아웃할까요?' });
    await userEvent.click(within(dialog).getByRole('button', { name: '로그아웃' }));

    expect(screen.getByRole('alertdialog', { name: '로그아웃했어요' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '카카오로 계속하기' })).toBeInTheDocument();
    expect(tokenStorage.getAccessToken()).toBeNull();
    expect(tokenStorage.getRefreshToken()).toBeNull();
    expect(queryClient.getQueryCache().getAll()).toEqual([]);
    expect(servGetNotificationSettings).toHaveBeenCalledTimes(1);
  });

  it('로그아웃하면 이 기기의 최근 쓴 이모티콘도 지운다', async () => {
    recentEmojiStorage.record('🔥');
    renderSettings();

    await userEvent.click(screen.getByRole('button', { name: '로그아웃' }));
    const dialog = screen.getByRole('alertdialog', { name: '로그아웃할까요?' });
    await userEvent.click(within(dialog).getByRole('button', { name: '로그아웃' }));

    expect(recentEmojiStorage.read()).toEqual([]);
  });

  it('탈퇴하기를 누르면 회원 탈퇴 화면으로 간다', async () => {
    renderSettings();

    await userEvent.click(screen.getByRole('button', { name: '탈퇴하기' }));

    expect(screen.getByRole('heading', { name: '회원 탈퇴' })).toBeInTheDocument();
  });

  it('이용약관을 누르면 동의 버튼 없는 약관 화면이 열리고, 뒤로 가면 설정으로 돌아온다', async () => {
    renderSettings();

    await userEvent.click(screen.getByRole('button', { name: '이용약관' }));

    expect(screen.getByRole('heading', { name: '서비스 이용 약관' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '동의' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByRole('heading', { name: '설정' })).toBeInTheDocument();
  });

  it('개인정보처리방침을 누르면 개인정보처리방침 화면이 열린다', async () => {
    renderSettings();

    await userEvent.click(screen.getByRole('button', { name: '개인정보처리방침' }));

    expect(screen.getByRole('heading', { name: '개인정보처리방침' })).toBeInTheDocument();
  });
});
