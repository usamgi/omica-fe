import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { ProfileCameraPage } from './ProfileCameraPage';

// jsdom에는 웹캠이 없어 촬영 부분을 찍기 버튼 하나로 바꿔 끼운다
vi.mock('@/pages/camera/camera-view', () => ({
  CameraView: ({ onCapture }: { onCapture: (photo: Blob) => void }) => (
    <button type="button" onClick={() => onCapture(new Blob(['shot'], { type: 'image/jpeg' }))}>
      찍기
    </button>
  ),
}));

vi.mock('@/pages/profile/picked-photo-url', () => ({
  toPickedPhotoUrl: () => 'blob:shot',
}));

/** 받은 사진 주소를 보여 주고, 누르면 뒤로 가는 자르기 화면 자리 */
function CropStub() {
  const navigate = useNavigate();
  const { photoUrl } = useLocation().state as { photoUrl: string };

  return (
    <button type="button" onClick={() => navigate(-1)}>
      자르기 화면 {photoUrl}
    </button>
  );
}

function renderCamera() {
  render(
    <MemoryRouter initialEntries={['/profile', '/profile/photo-camera']} initialIndex={1}>
      <Routes>
        <Route path="/profile" element={<p>프로필 화면</p>} />
        <Route path="/profile/photo-camera" element={<ProfileCameraPage />} />
        <Route path="/profile/photo-crop" element={<CropStub />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProfileCameraPage', () => {
  it('찍으면 찍은 사진으로 자르기 화면에 가고, 거기서 뒤로 가면 프로필로 돌아간다', async () => {
    renderCamera();

    await userEvent.click(screen.getByRole('button', { name: '찍기' }));
    const crop = screen.getByRole('button', { name: '자르기 화면 blob:shot' });

    await userEvent.click(crop);

    expect(screen.getByText('프로필 화면')).toBeInTheDocument();
  });

  it('뒤로 가기를 누르면 프로필로 돌아간다', async () => {
    renderCamera();

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('프로필 화면')).toBeInTheDocument();
  });
});
