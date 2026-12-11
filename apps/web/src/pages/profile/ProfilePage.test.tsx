import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SettingsPage } from '@/pages/settings';
import { servGetMyInfo, servUpdateMyInfo } from '@/services/members/member-services';
import {
  servFetchNoticeUnread,
  servFetchNotices,
  servReadAllNotices,
} from '@/services/notices/notice-services';
import type { MyInfo } from '@/services/members/member-types';
import { ApiError } from '@/shared/api/api-fetch';
import { createMutationCache } from '@/shared/api/mutation-cache';
import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { NoticeListPage } from './notice';
import { PhotoCropPage } from './photo-crop';
import { PhotoDetailPage } from './photo-detail';
import { ProfilePage } from './ProfilePage';

vi.mock('@/services/members/member-services', () => ({
  servGetMyInfo: vi.fn(),
  servUpdateMyInfo: vi.fn(),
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
    vi.mocked(servFetchNoticeUnread).mockReset().mockResolvedValue({ hasUnread: false });
    vi.mocked(servFetchNotices).mockReset().mockResolvedValue([]);
    vi.mocked(servReadAllNotices).mockReset().mockResolvedValue(undefined);
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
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

    await userEvent.click(screen.getByRole('button', { name: '11월 10일 사진 2장 보기' }));

    expect(screen.getByRole('heading', { name: '하늘' })).toBeInTheDocument();
    expect(screen.getByText('11월 10일 · 오후 3:12')).toBeInTheDocument();
  });

  it('프로필 사진을 누르면 사진 변경 시트가 열리고 기본 이미지를 고르면 닫힌다', async () => {
    renderProfile();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(await screen.findByRole('button', { name: '프로필 사진 바꾸기' }));
    expect(screen.getByRole('dialog', { name: '프로필 사진을 바꿔요' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '기본 이미지로 변경' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it.each(['앨범에서 선택', '사진 찍기'])(
    '사진 변경 시트에서 %s을 고르면 사진 자르기 화면으로 간다',
    async (action) => {
      renderProfile(
        <Routes>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/photo-crop" element={<PhotoCropPage />} />
        </Routes>,
      );

      await userEvent.click(await screen.findByRole('button', { name: '프로필 사진 바꾸기' }));
      await userEvent.click(screen.getByRole('button', { name: action }));

      expect(screen.getByRole('heading', { name: '사진 자르기' })).toBeInTheDocument();
      expect(screen.getByRole('img', { name: '자를 사진' })).toBeInTheDocument();
    },
  );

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
