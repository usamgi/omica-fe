import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

import { LoginPage } from '@/pages/login/LoginPage';
import { tokenStorage } from '@/shared/auth/token-storage';
import { TermDetailPage } from '@/pages/terms/TermDetailPage';

import { SettingsPage } from './SettingsPage';
import { WithdrawPage } from './withdraw';

function renderSettings() {
  return render(
    <MemoryRouter initialEntries={['/profile', '/settings']} initialIndex={1}>
      <Routes>
        <Route path="/profile" element={<p>프로필 화면</p>} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/settings/withdraw" element={<WithdrawPage />} />
        <Route path="/settings/terms/:termId" element={<TermDetailPage canAgree={false} />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('SettingsPage', () => {
  it('뒤로 가기를 누르면 들어오기 전 화면으로 돌아간다', async () => {
    renderSettings();

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('프로필 화면')).toBeInTheDocument();
  });

  it('알림 받기 스위치를 누르면 꺼지고, 다시 누르면 켜진다', async () => {
    renderSettings();
    const toggle = screen.getByRole('switch', { name: '알림 받기' });
    expect(toggle).toBeChecked();

    await userEvent.click(toggle);
    expect(toggle).not.toBeChecked();

    await userEvent.click(toggle);
    expect(toggle).toBeChecked();
  });

  it('연결된 계정은 해제, 연결하지 않은 계정은 연동 버튼을 보여 준다', () => {
    renderSettings();

    expect(screen.getByText('rudgus@gmail.com')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '카카오 계정 해제' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '애플 계정 연동' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '구글 계정 연동' })).toBeInTheDocument();
  });

  it('로그아웃 팝업에서 취소를 누르면 팝업만 닫히고 설정에 남는다', async () => {
    renderSettings();

    await userEvent.click(screen.getByRole('button', { name: '로그아웃' }));
    expect(screen.getByRole('alertdialog', { name: '로그아웃할까요?' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '취소' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '설정' })).toBeInTheDocument();
  });

  it('로그아웃 팝업에서 로그아웃을 누르면 토큰을 지우고 로그인 화면으로 가서 완료 팝업을 띄운다', async () => {
    tokenStorage.save({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    renderSettings();

    await userEvent.click(screen.getByRole('button', { name: '로그아웃' }));
    const dialog = screen.getByRole('alertdialog', { name: '로그아웃할까요?' });
    await userEvent.click(within(dialog).getByRole('button', { name: '로그아웃' }));

    expect(screen.getByRole('alertdialog', { name: '로그아웃했어요' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '카카오로 계속하기' })).toBeInTheDocument();
    expect(tokenStorage.getAccessToken()).toBeNull();
    expect(tokenStorage.getRefreshToken()).toBeNull();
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
