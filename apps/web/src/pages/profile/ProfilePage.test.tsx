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
});
