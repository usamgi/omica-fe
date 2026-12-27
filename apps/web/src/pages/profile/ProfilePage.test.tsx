import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SettingsPage } from '@/pages/settings';
import {
  servDeleteProfileImage,
  servGetMyInfo,
  servGetPhotoCalendar,
  servUpdateMyInfo,
} from '@/services/members/member-services';
import {
  servFetchNoticeUnread,
  servFetchNotices,
  servReadAllNotices,
} from '@/services/notices/notice-services';
import type { MyInfo, PhotoCalendarResponse } from '@/services/members/member-types';
import { servFetchMyDayPhotos } from '@/services/photos/photo-services';
import type { MyPhotoPageResponse } from '@/services/photos/photo-types';
import { ApiError } from '@/shared/api/api-fetch';
import { createMutationCache } from '@/shared/api/mutation-cache';
import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { FEEDBACK_FORM_URL } from './feedback-form';
import { NoticeListPage } from './notice';
import { PhotoCropPage } from './photo-crop';
import { PhotoDetailPage } from './photo-detail';
import { ProfilePage } from './ProfilePage';

vi.mock('@/services/blocks/block-services', () => ({
  servGetBlockedMembers: vi.fn(() => Promise.resolve([])),
  servDeleteBlock: vi.fn(),
}));

vi.mock('@/services/members/member-services', () => ({
  servGetMyInfo: vi.fn(),
  servUpdateMyInfo: vi.fn(),
  servGetPhotoCalendar: vi.fn(),
  servDeleteProfileImage: vi.fn(),
  // 설정 화면에 들어가는 테스트가 알림과 계정 블럭을 그린다
  servGetNotificationSettings: vi.fn(() => Promise.resolve({ pushEnabled: true })),
  servUpdateNotificationSettings: vi.fn(),
  servGetSocialAccounts: vi.fn(() => Promise.resolve([])),
  servCreateLinkToken: vi.fn(),
  servDeleteSocialAccount: vi.fn(),
}));

vi.mock('@/services/photos/photo-services', () => ({
  servFetchMyDayPhotos: vi.fn(),
}));

vi.mock('@/services/notices/notice-services', () => ({
  servFetchNotices: vi.fn(),
  servFetchNotice: vi.fn(),
  servFetchNoticeUnread: vi.fn(),
  servReadAllNotices: vi.fn(),
}));

const MY_INFO: MyInfo = {
  memberId: 'm1',
  nickname: '유진',
  language: 'ko',
  profileImageUrl: 'https://cdn.test/me.jpg',
  photoCount: 18,
  roomCount: 2,
  createdAt: '2026-11-01T00:00:00Z',
};

// jsdom에는 고른 사진을 주소로 바꾸는 API가 없어 고정된 주소를 돌려주게 한다
Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: () => 'blob:picked' });
Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: () => undefined });

/** 테스트의 오늘. 2026년 11월 22일입니다. */
const TODAY = new Date(2026, 10, 22, 9, 0);

const NOVEMBER: PhotoCalendarResponse = {
  year: 2026,
  month: 11,
  photoCount: 3,
  days: [
    { day: 3, thumbnailUrl: 'https://cdn.test/day-3.jpg', count: 1 },
    { day: 10, thumbnailUrl: 'https://cdn.test/day-10.jpg', count: 2 },
  ],
};

/** 시각은 기기 시간대로 읽히도록 시간대 없이 둡니다. CI는 UTC입니다. */
const NOVEMBER_10: MyPhotoPageResponse = {
  content: [
    {
      photoId: 'p1',
      missionDate: '2026-11-10',
      missionWord: '하늘',
      caption: '구름이 손에 잡힐 것 같았던 날',
      thumbnailUrl: 'https://cdn.test/p1-thumb.jpg',
      originalUrl: 'https://cdn.test/p1.jpg',
      createdAt: '2026-11-10T15:12:00',
    },
    {
      photoId: 'p2',
      missionDate: '2026-11-10',
      missionWord: '하늘',
      caption: null,
      thumbnailUrl: 'https://cdn.test/p2-thumb.jpg',
      originalUrl: 'https://cdn.test/p2.jpg',
      createdAt: '2026-11-10T17:30:00',
    },
  ],
};

/** 서버 대신 목 서비스로 읽고 쓰는 쿼리 환경에서 그립니다. `routes`가 없으면 프로필만 그립니다. */
function renderProfile(routes?: ReactNode, initialEntries = ['/profile']) {
  const queryClient = new QueryClient({
    mutationCache: createMutationCache(),
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries} initialIndex={initialEntries.length - 1}>
        {routes ?? <ProfilePage />}
        <Toast />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ProfilePage', () => {
  beforeEach(() => {
    vi.mocked(servGetMyInfo).mockReset().mockResolvedValue(MY_INFO);
    vi.mocked(servUpdateMyInfo).mockReset();
    vi.mocked(servGetPhotoCalendar)
      .mockReset()
      .mockImplementation(async (year, month) =>
        year === 2026 && month === 11 ? NOVEMBER : { year, month, photoCount: 0, days: [] },
      );
    vi.mocked(servFetchMyDayPhotos).mockReset().mockResolvedValue(NOVEMBER_10);
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(TODAY);
    vi.mocked(servFetchNoticeUnread).mockReset().mockResolvedValue({ hasUnread: false });
    vi.mocked(servFetchNotices).mockReset().mockResolvedValue([]);
    vi.mocked(servReadAllNotices).mockReset().mockResolvedValue(undefined);
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('서버의 내 닉네임과 올린 사진 수를 보여 준다', async () => {
    renderProfile();

    expect(await screen.findByRole('heading', { name: '유진' })).toBeInTheDocument();
    expect(screen.getByText('지금까지 올린 사진 18장')).toBeInTheDocument();
  });

  it('프로필 사진이 없으면 닉네임 첫 글자를 보여 준다', async () => {
    vi.mocked(servGetMyInfo).mockResolvedValue({ ...MY_INFO, profileImageUrl: null });
    renderProfile();

    const avatarButton = await screen.findByRole('button', { name: '프로필 사진 바꾸기' });

    expect(avatarButton).toHaveTextContent('유');
    expect(avatarButton.querySelector('img')).toBeNull();
  });

  it('내 정보를 읽지 못하면 안내를 보이고, 다시 시도하면 다시 읽는다', async () => {
    vi.mocked(servGetMyInfo).mockRejectedValueOnce(new ApiError(0, '', { code: 'NETWORK_ERROR' }));
    renderProfile();

    expect(await screen.findByRole('alert')).toHaveTextContent('내 정보를 불러오지 못했어요');
    await userEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(await screen.findByRole('heading', { name: '유진' })).toBeInTheDocument();
    expect(servGetMyInfo).toHaveBeenCalledTimes(2);
  });

  it('뒤로 가기를 누르면 들어오기 전 화면으로 돌아간다', async () => {
    renderProfile(
      <Routes>
        <Route path="/home" element={<p>홈 화면</p>} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>,
      ['/home', '/profile'],
    );

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('홈 화면')).toBeInTheDocument();
  });

  it('달력에서 사진을 올린 날을 누르면 그날의 사진 상세로 간다', async () => {
    renderProfile(
      <Routes>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/photos/:date" element={<PhotoDetailPage />} />
      </Routes>,
    );

    await userEvent.click(await screen.findByRole('button', { name: '11월 10일 사진 2장 보기' }));

    expect(await screen.findByRole('heading', { name: '하늘' })).toBeInTheDocument();
    expect(screen.getByText('11월 10일 · 오후 3:12')).toBeInTheDocument();
    expect(servFetchMyDayPhotos).toHaveBeenCalledWith('2026-11-10', expect.any(AbortSignal));
  });

  it('달력은 오늘이 속한 달의 내 사진으로 시작한다', async () => {
    renderProfile();

    expect(await screen.findByText('이번 달 3장')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '2026. 11' })).toBeInTheDocument();
    expect(servGetPhotoCalendar).toHaveBeenCalledWith(2026, 11, expect.any(AbortSignal));
  });

  it('이전 달을 누르면 그 달의 사진을 읽고, 다음 달로 돌아올 수 있다', async () => {
    renderProfile();
    await screen.findByText('이번 달 3장');

    await userEvent.click(screen.getByRole('button', { name: '이전 달' }));

    expect(screen.getByRole('heading', { name: '2026. 10' })).toBeInTheDocument();
    expect(await screen.findByText('10월 0장')).toBeInTheDocument();
    expect(servGetPhotoCalendar).toHaveBeenCalledWith(2026, 10, expect.any(AbortSignal));

    await userEvent.click(screen.getByRole('button', { name: '다음 달' }));

    expect(await screen.findByText('이번 달 3장')).toBeInTheDocument();
  });

  it('11달 전까지만 넘겨 볼 수 있다', async () => {
    renderProfile();
    const prev = await screen.findByRole('button', { name: '이전 달' });

    for (let count = 0; count < 11; count += 1) await userEvent.click(prev);

    expect(screen.getByRole('heading', { name: '2025. 12' })).toBeInTheDocument();
    expect(prev).toBeDisabled();
  });

  it('사진 달력을 읽지 못하면 안내를 보이고, 다시 시도하면 달력 사진을 보여 준다', async () => {
    vi.mocked(servGetPhotoCalendar).mockRejectedValueOnce(new ApiError(500, ''));
    renderProfile();

    expect(await screen.findByRole('alert')).toHaveTextContent('사진을 불러오지 못했어요');
    await userEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(await screen.findByText('이번 달 3장')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('기본 이미지로 변경을 고르면 서버에서 사진을 지우고, 시트가 닫히며 닉네임 첫 글자가 보인다', async () => {
    vi.mocked(servDeleteProfileImage).mockResolvedValue(undefined);
    renderProfile();

    await userEvent.click(await screen.findByRole('button', { name: '프로필 사진 바꾸기' }));
    expect(screen.getByRole('dialog', { name: '프로필 사진을 바꿔요' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '기본 이미지로 변경' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(servDeleteProfileImage).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('유')).toBeInTheDocument();
  });

  it('기본 이미지로 바꾸지 못하면 실패 토스트를 띄우고 사진은 그대로다', async () => {
    vi.mocked(servDeleteProfileImage).mockRejectedValue(new ApiError(500, ''));
    renderProfile();

    await userEvent.click(await screen.findByRole('button', { name: '프로필 사진 바꾸기' }));
    await userEvent.click(screen.getByRole('button', { name: '기본 이미지로 변경' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      '기본 이미지로 바꾸지 못했어요. 다시 시도해 주세요',
    );
    expect(screen.queryByText('유')).not.toBeInTheDocument();
  });

  it.each([
    ['앨범에서 선택', '앨범에서 고를 사진'],
    ['사진 찍기', '찍을 사진'],
  ])(
    '모바일에서 %s을 고르면 시트를 연 채로 기기 화면을 열고, 고른 사진으로 사진 자르기 화면에 간다',
    async (action, input) => {
      vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(pointer: coarse)' }));
      const openPicker = vi.spyOn(HTMLInputElement.prototype, 'click');
      renderProfile(
        <Routes>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/photo-crop" element={<PhotoCropPage />} />
        </Routes>,
      );

      await userEvent.click(await screen.findByRole('button', { name: '프로필 사진 바꾸기' }));
      await userEvent.click(screen.getByRole('button', { name: action }));
      expect(openPicker.mock.contexts.at(-1)).toBe(screen.getByLabelText(input));
      // iOS의 사진 보관함, 사진 찍기, 파일 선택 메뉴가 시트 위에 뜨도록 고르기 전에는 닫지 않는다
      expect(screen.getByRole('dialog', { name: '프로필 사진을 바꿔요' })).toBeInTheDocument();

      await userEvent.upload(
        screen.getByLabelText(input),
        new File(['photo'], 'me.jpg', { type: 'image/jpeg' }),
      );

      expect(screen.getByRole('heading', { name: '사진 자르기' })).toBeInTheDocument();
      expect(screen.getByRole('img', { name: '자를 사진' })).toHaveAttribute('src', 'blob:picked');
    },
  );

  it('데스크톱 브라우저에서 사진 찍기를 고르면 웹캠 촬영 화면으로 간다', async () => {
    const openPicker = vi.spyOn(HTMLInputElement.prototype, 'click');
    renderProfile(
      <Routes>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/photo-camera" element={<p>웹캠 촬영 화면</p>} />
      </Routes>,
    );

    await userEvent.click(await screen.findByRole('button', { name: '프로필 사진 바꾸기' }));
    await userEvent.click(screen.getByRole('button', { name: '사진 찍기' }));

    expect(screen.getByText('웹캠 촬영 화면')).toBeInTheDocument();
    expect(openPicker).not.toHaveBeenCalled();
  });

  it('모바일의 사진 찍기는 앞 카메라로 연다', () => {
    renderProfile();

    expect(screen.getByLabelText('찍을 사진')).toHaveAttribute('capture', 'user');
  });

  it('닉네임을 바꾸고 완료를 누르면 서버에 저장하고, 시트가 닫히며 새 닉네임이 보인다', async () => {
    vi.mocked(servUpdateMyInfo).mockResolvedValue({
      memberId: 'm1',
      nickname: '하람',
      language: 'ko',
    });
    renderProfile();

    await userEvent.click(await screen.findByRole('button', { name: '닉네임 바꾸기' }));
    const input = screen.getByRole('textbox', { name: '닉네임' });
    await userEvent.clear(input);
    await userEvent.type(input, '하람');
    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(await screen.findByRole('heading', { name: '하람' })).toBeInTheDocument();
    expect(servUpdateMyInfo).toHaveBeenCalledWith({ nickname: '하람' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('닉네임 저장에 실패하면 실패를 한 번 알리고, 시트와 입력한 글자와 프로필 닉네임을 그대로 둔다', async () => {
    vi.mocked(servUpdateMyInfo).mockRejectedValue(new ApiError(500, '', { code: 'UNKNOWN' }));
    renderProfile();

    await userEvent.click(await screen.findByRole('button', { name: '닉네임 바꾸기' }));
    const input = screen.getByRole('textbox', { name: '닉네임' });
    await userEvent.clear(input);
    await userEvent.type(input, '하람');
    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      '저장하지 못했어요. 다시 시도해 주세요',
    );
    expect(useToastStore.getState().showCount).toBe(1);
    expect(screen.getByRole('dialog', { name: '닉네임을 바꿔요' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '유진' })).toBeInTheDocument();
    expect(input).toHaveValue('하람');
  });

  it('서버가 쓸 수 없는 닉네임이라고 하면 서버 문구로 알린다', async () => {
    vi.mocked(servUpdateMyInfo).mockRejectedValue(
      new ApiError(400, '닉네임에 이모지는 쓸 수 없어요', { code: 'NICKNAME_INVALID' }),
    );
    renderProfile();

    await userEvent.click(await screen.findByRole('button', { name: '닉네임 바꾸기' }));
    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '님');
    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(await screen.findByRole('status')).toHaveTextContent('닉네임에 이모지는 쓸 수 없어요');
  });

  it('메뉴에서 설정을 누르면 설정 화면으로 간다', async () => {
    renderProfile(
      <Routes>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>,
    );

    await userEvent.click(screen.getByRole('button', { name: '설정' }));

    expect(screen.getByRole('heading', { name: '설정' })).toBeInTheDocument();
  });

  it('메뉴에서 피드백 보내기를 누르면 구글폼을 새 창으로 열고 프로필에 그대로 있다', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    renderProfile();

    await userEvent.click(screen.getByRole('button', { name: '피드백 보내기' }));

    expect(open).toHaveBeenCalledExactlyOnceWith(
      FEEDBACK_FORM_URL,
      '_blank',
      'noopener,noreferrer',
    );
    expect(screen.getByRole('navigation', { name: '프로필 메뉴' })).toBeInTheDocument();
    expect(screen.queryByText('아직 준비 중이에요')).not.toBeInTheDocument();
    open.mockRestore();
  });

  it('새 공지가 있으면 공지사항에 새 공지 표시가 있고, 공지 목록에 다녀오면 사라진다', async () => {
    vi.mocked(servFetchNoticeUnread).mockResolvedValue({ hasUnread: true });
    renderProfile(
      <Routes>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/profile/notices" element={<NoticeListPage />} />
      </Routes>,
    );

    await userEvent.click(await screen.findByRole('button', { name: '공지사항, 새 공지 있음' }));
    expect(await screen.findByRole('list', { name: '공지 목록' })).toBeInTheDocument();
    await waitFor(() => expect(servReadAllNotices).toHaveBeenCalled());

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));
    expect(await screen.findByRole('button', { name: '공지사항' })).toBeInTheDocument();
  });
});
