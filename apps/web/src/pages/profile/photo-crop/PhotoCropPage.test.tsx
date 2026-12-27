import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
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
/** 740×986 사진의 처음 원. 칸 폭의 260/370을 가운데에 둔다 */
const START_CROP = { x: 110, y: 233, size: 520 };

/**
 * jsdom은 사진을 읽지 않아 원본 크기(740×986)를 넣고 다 읽었다고 알립니다.
 * 사진 칸은 화면에 370px 폭으로 그려진다고 두어, 화면 1px이 원본 2px입니다.
 */
function loadPhoto() {
  const image = screen.getByRole('img', { name: '자를 사진' });
  const box = image.parentElement as HTMLElement;
  Object.defineProperty(image, 'naturalWidth', { value: 740 });
  Object.defineProperty(image, 'naturalHeight', { value: 986 });
  vi.spyOn(box, 'getBoundingClientRect').mockReturnValue({ width: 370 } as DOMRect);
  fireEvent.load(image);
  return box;
}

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
    // jsdom에는 포인터 캡처가 없다
    HTMLElement.prototype.setPointerCapture ??= () => undefined;
  });

  it('완료를 누르면 원 안을 잘라 올리고 프로필 사진으로 저장한 뒤 돌아간다', async () => {
    renderCrop({ photoUrl: 'blob:picked' });
    expect(screen.getByRole('img', { name: '자를 사진' })).toHaveAttribute('src', 'blob:picked');
    loadPhoto();

    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(await screen.findByText('프로필 화면')).toBeInTheDocument();
    expect(cropProfilePhoto).toHaveBeenCalledWith('blob:picked', START_CROP);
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
    loadPhoto();

    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(await screen.findByRole('status')).toHaveTextContent('연결이 불안정해요');
    expect(screen.getByRole('heading', { name: '사진 자르기' })).toBeInTheDocument();
    expect(servUpdateProfileImage).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: '완료' })).toBeEnabled();
  });

  it('사진을 자르지 못해도 같은 실패 토스트를 띄운다', async () => {
    vi.mocked(cropProfilePhoto).mockRejectedValue(new Error('profile photo encode failed'));
    renderCrop({ photoUrl: 'blob:picked' });
    loadPhoto();

    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      '사진을 바꾸지 못했어요. 다시 시도해 주세요',
    );
    expect(servCreateProfileImageUploadUrl).not.toHaveBeenCalled();
  });

  it('사진을 읽기 전에는 완료를 누를 수 없다', () => {
    renderCrop({ photoUrl: 'blob:picked' });

    expect(screen.getByRole('button', { name: '완료' })).toBeDisabled();
  });

  it('원을 끌면 끈 만큼 옮긴 자리를 자른다', async () => {
    renderCrop({ photoUrl: 'blob:picked' });
    const box = loadPhoto();

    fireEvent.pointerDown(box, { pointerId: 1, clientX: 100, clientY: 100 });
    fireEvent.pointerMove(box, { pointerId: 1, clientX: 110, clientY: 95 });
    fireEvent.pointerUp(box, { pointerId: 1, clientX: 110, clientY: 95 });
    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    expect(cropProfilePhoto).toHaveBeenCalledWith('blob:picked', { x: 130, y: 223, size: 520 });
  });

  it('두 손가락을 벌리면 원이 커지고, 사진 밖으로는 나가지 않는다', async () => {
    renderCrop({ photoUrl: 'blob:picked' });
    const box = loadPhoto();

    fireEvent.pointerDown(box, { pointerId: 1, clientX: 100, clientY: 200 });
    fireEvent.pointerDown(box, { pointerId: 2, clientX: 200, clientY: 200 });
    fireEvent.pointerMove(box, { pointerId: 2, clientX: 250, clientY: 200 });
    await userEvent.click(screen.getByRole('button', { name: '완료' }));

    // 1.5배(780)는 사진 폭(740)을 넘어 폭에 맞추고, 왼쪽 끝에 붙는다
    expect(cropProfilePhoto).toHaveBeenCalledWith('blob:picked', { x: 0, y: 123, size: 740 });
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
