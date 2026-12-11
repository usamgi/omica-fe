import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

import { MOCK_SAVE_FAIL_NICKNAME } from './mock/nickname';
import { NoticeListPage } from './notice';
import { useNoticeSeenStore } from './notice/notice-seen-store';
import { PhotoCropPage } from './photo-crop';
import { PhotoDetailPage } from './photo-detail';
import { ProfilePage } from './ProfilePage';
import { SettingsPage } from '@/pages/settings';

describe('ProfilePage', () => {
  it('뒤로 가기를 누르면 들어오기 전 화면으로 돌아간다', async () => {
    render(
      <MemoryRouter initialEntries={['/home', '/profile']} initialIndex={1}>
        <Routes>
          <Route path="/home" element={<p>홈 화면</p>} />
          <Route path="/profile" element={<ProfilePage />} />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('홈 화면')).toBeInTheDocument();
  });

  it('달력에서 사진을 올린 날을 누르면 그날의 사진 상세로 간다', async () => {
    render(
      <MemoryRouter initialEntries={['/profile']}>
        <Routes>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/photos/:date" element={<PhotoDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('button', { name: '11월 10일 사진 2장 보기' }));

    expect(screen.getByRole('heading', { name: '하늘' })).toBeInTheDocument();
    expect(screen.getByText('11월 10일 · 오후 3:12')).toBeInTheDocument();
  });

  it('프로필 사진을 누르면 사진 변경 시트가 열리고 기본 이미지를 고르면 닫힌다', async () => {
    render(
      <MemoryRouter initialEntries={['/profile']}>
        <ProfilePage />
      </MemoryRouter>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '프로필 사진 바꾸기' }));
    expect(screen.getByRole('dialog', { name: '프로필 사진을 바꿔요' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '기본 이미지로 변경' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it.each(['앨범에서 선택', '사진 찍기'])(
    '사진 변경 시트에서 %s을 고르면 사진 자르기 화면으로 간다',
    async (action) => {
      render(
        <MemoryRouter initialEntries={['/profile']}>
          <Routes>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/photo-crop" element={<PhotoCropPage />} />
          </Routes>
        </MemoryRouter>,
      );

      await userEvent.click(screen.getByRole('button', { name: '프로필 사진 바꾸기' }));
      await userEvent.click(screen.getByRole('button', { name: action }));

      expect(screen.getByRole('heading', { name: '사진 자르기' })).toBeInTheDocument();
      expect(screen.getByRole('img', { name: '자를 사진' })).toBeInTheDocument();
    },
  );

  it('닉네임을 바꾸고 완료를 누르면 시트가 닫히고 프로필에 새 닉네임이 보인다', async () => {
    render(
      <MemoryRouter initialEntries={['/profile']}>
        <ProfilePage />
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('button', { name: '닉네임 바꾸기' }));
    const input = screen.getByRole('textbox', { name: '닉네임' });
    await userEvent.clear(input);
    await userEvent.type(input, '하람');
    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(await screen.findByRole('heading', { name: '하람' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('닉네임 저장에 실패하면 시트가 열린 채로 남고 프로필 닉네임은 그대로다', async () => {
    render(
      <MemoryRouter initialEntries={['/profile']}>
        <ProfilePage />
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('button', { name: '닉네임 바꾸기' }));
    const input = screen.getByRole('textbox', { name: '닉네임' });
    await userEvent.clear(input);
    await userEvent.type(input, MOCK_SAVE_FAIL_NICKNAME);
    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(screen.getByRole('dialog', { name: '닉네임을 바꿔요' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '유진' })).toBeInTheDocument();
    expect(input).toHaveValue(MOCK_SAVE_FAIL_NICKNAME);
  });

  it('메뉴에서 설정을 누르면 설정 화면으로 간다', async () => {
    render(
      <MemoryRouter initialEntries={['/profile']}>
        <Routes>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('button', { name: '설정' }));

    expect(screen.getByRole('heading', { name: '설정' })).toBeInTheDocument();
  });

  it('새 공지가 있으면 공지사항에 새 공지 표시가 있고, 공지 목록에 다녀오면 사라진다', async () => {
    useNoticeSeenStore.setState({ hasSeenNewNotice: false });
    render(
      <MemoryRouter initialEntries={['/profile']}>
        <Routes>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/notices" element={<NoticeListPage />} />
        </Routes>
      </MemoryRouter>,
    );

    await userEvent.click(screen.getByRole('button', { name: '공지사항, 새 공지 있음' }));
    expect(screen.getByRole('list', { name: '공지 목록' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));
    expect(screen.getByRole('button', { name: '공지사항' })).toBeInTheDocument();
  });
});
