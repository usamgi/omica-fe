import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  servCreateProfileImageUploadUrl,
  servUpdateProfileImage,
} from '@/services/members/member-services';
import { uploadToStorage } from '@/services/photos/photo-storage';
import { ApiError } from '@/shared/api/api-fetch';
import { createMutationCache } from '@/shared/api/mutation-cache';
import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { cropProfilePhoto } from './crop-profile-photo';
import { PhotoCropPage } from './PhotoCropPage';

vi.mock('@/services/members/member-services', () => ({
  servCreateProfileImageUploadUrl: vi.fn(),
  servUpdateProfileImage: vi.fn(),
}));

vi.mock('@/services/photos/photo-storage', () => ({
  uploadToStorage: vi.fn(),
}));

// jsdom은 캔버스로 사진을 그리지 못해 자르기만 바꿔 끼운다
vi.mock('./crop-profile-photo', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./crop-profile-photo')>()),
  cropProfilePhoto: vi.fn(),
}));

const CROPPED = new Blob(['cropped'], { type: 'image/jpeg' });

function renderCrop(state?: { photoUrl: string }) {
  const queryClient = new QueryClient({
    mutationCache: createMutationCache(),
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter
        initialEntries={['/profile', { pathname: '/profile/photo-crop', state }]}
        initialIndex={1}
      >
        <Routes>
          <Route path="/profile" element={<p>프로필 화면</p>} />
          <Route path="/profile/photo-crop" element={<PhotoCropPage />} />
        </Routes>
        <Toast />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('PhotoCropPage', () => {
  beforeEach(() => {
    vi.mocked(cropProfilePhoto).mockReset().mockResolvedValue(CROPPED);
    vi.mocked(servCreateProfileImageUploadUrl).mockReset().mockResolvedValue({
      uploadUrl: 'https://storage.test/upload',
      objectKey: 'profile/m1.jpg',
      expiresIn: 600,
    });
    vi.mocked(uploadToStorage).mockReset().mockResolvedValue(undefined);
    vi.mocked(servUpdateProfileImage)
      .mockReset()
      .mockResolvedValue({ profileImageUrl: 'https://cdn.test/m1.jpg' });
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  });

  it('완료를 누르면 원 안을 잘라 올리고 프로필 사진으로 저장한 뒤 돌아간다', async () => {
    renderCrop({ photoUrl: 'blob:picked' });
    expect(screen.getByRole('img', { name: '자를 사진' })).toHaveAttribute('src', 'blob:picked');

    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(await screen.findByText('프로필 화면')).toBeInTheDocument();
    expect(cropProfilePhoto).toHaveBeenCalledWith('blob:picked');
    expect(servCreateProfileImageUploadUrl).toHaveBeenCalledWith({
      fileName: 'profile.jpg',
      contentType: 'image/jpeg',
      fileSizeBytes: CROPPED.size,
    });
    expect(uploadToStorage).toHaveBeenCalledWith('https://storage.test/upload', CROPPED);
    expect(servUpdateProfileImage).toHaveBeenCalledWith('profile/m1.jpg');
  });

  it('올리지 못하면 실패 토스트를 띄우고 이 화면에 남는다', async () => {
    vi.mocked(uploadToStorage).mockRejectedValue(new ApiError(0, '', { code: 'NETWORK_ERROR' }));
    renderCrop({ photoUrl: 'blob:picked' });

    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(await screen.findByRole('status')).toHaveTextContent('연결이 불안정해요');
    expect(screen.getByRole('heading', { name: '사진 자르기' })).toBeInTheDocument();
    expect(servUpdateProfileImage).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: '완료' })).toBeEnabled();
  });

  it('사진을 자르지 못해도 같은 실패 토스트를 띄운다', async () => {
    vi.mocked(cropProfilePhoto).mockRejectedValue(new Error('profile photo encode failed'));
    renderCrop({ photoUrl: 'blob:picked' });

    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      '사진을 바꾸지 못했어요. 다시 시도해 주세요',
    );
    expect(servCreateProfileImageUploadUrl).not.toHaveBeenCalled();
  });

  it('뒤로 가기를 누르면 올리지 않고 들어오기 전 화면으로 돌아간다', async () => {
    renderCrop({ photoUrl: 'blob:picked' });

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('프로필 화면')).toBeInTheDocument();
    expect(cropProfilePhoto).not.toHaveBeenCalled();
  });

  it('자를 사진 없이 들어오면 프로필 화면으로 돌려보낸다', () => {
    renderCrop();

    expect(screen.getByText('프로필 화면')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: '사진 자르기' })).not.toBeInTheDocument();
  });
});
