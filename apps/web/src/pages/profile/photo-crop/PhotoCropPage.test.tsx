import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

import { PhotoCropPage } from './PhotoCropPage';

describe('PhotoCropPage', () => {
  it.each(['뒤로 가기', '완료'])('%s를 누르면 들어오기 전 화면으로 돌아간다', async (button) => {
    render(
      <MemoryRouter
        initialEntries={[
          '/profile',
          { pathname: '/profile/photo-crop', state: { photoUrl: 'photo.jpg' } },
        ]}
        initialIndex={1}
      >
        <Routes>
          <Route path="/profile" element={<p>프로필 화면</p>} />
          <Route path="/profile/photo-crop" element={<PhotoCropPage />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByRole('img', { name: '자를 사진' })).toHaveAttribute('src', 'photo.jpg');

    await userEvent.click(screen.getByRole('button', { name: button }));

    expect(screen.getByText('프로필 화면')).toBeInTheDocument();
  });

  it('자를 사진 없이 들어오면 프로필 화면으로 돌려보낸다', () => {
    render(
      <MemoryRouter initialEntries={['/profile/photo-crop']}>
        <Routes>
          <Route path="/profile" element={<p>프로필 화면</p>} />
          <Route path="/profile/photo-crop" element={<PhotoCropPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('프로필 화면')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: '사진 자르기' })).not.toBeInTheDocument();
  });
});
