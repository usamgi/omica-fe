import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

import { ProfileSetupPage } from './ProfileSetupPage';

function renderProfileSetup() {
  render(
    <MemoryRouter initialEntries={['/terms', '/profile-setup']} initialIndex={1}>
      <Routes>
        <Route path="/terms" element={<p>약관 동의 화면</p>} />
        <Route path="/profile-setup" element={<ProfileSetupPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProfileSetupPage', () => {
  it('뒤로 가기를 누르면 약관 동의로 돌아간다', async () => {
    renderProfileSetup();

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('약관 동의 화면')).toBeInTheDocument();
  });

  it('닉네임을 입력하기 전에는 다음 버튼을 누를 수 없다', () => {
    renderProfileSetup();

    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });
});
