import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

import { ProfilePage } from './ProfilePage';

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

  it('프로필 사진을 누르면 사진 변경 시트가 열리고 항목을 고르면 닫힌다', async () => {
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
});
