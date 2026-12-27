import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';

import { useChangeProfileImage } from '@/services/members/use-change-profile-image';
import { useStatusBarStyle } from '@/shared/lib/use-status-bar-style';
import { Button } from '@/shared/ui/button';
import { TopBar } from '@/shared/ui/top-bar';

import { cropProfilePhoto, profileCropRect, type SquareCrop } from './crop-profile-photo';
import { CropViewfinder } from './CropViewfinder';
import type { PhotoSize } from './use-crop-gesture';

export interface PhotoCropState {
  photoUrl: string;
}

/**
 * @description 프로필 사진 자르기 화면
 *
 * @remarks
 * 프로필 사진 변경 시트에서 고른 사진을 `location.state`로 받습니다. 사진 없이 들어오면 프로필로 돌려보냅니다.
 * 원은 사진 가운데에서 시작하고, 끌어서 옮기고 두 손가락으로 크기를 맞춥니다. 사진을 읽기 전에는 완료를 누를 수 없습니다.
 * 완료를 누르면 원 안을 320×320으로 잘라 프로필 사진으로 올리고 돌아갑니다. 실패하면 토스트를 띄우고 이 화면에 남습니다.
 * @internal
 * @name PhotoCropPage
 */
export function PhotoCropPage() {
  const navigate = useNavigate();
  const state = useLocation().state as PhotoCropState | null;
  const changeImage = useChangeProfileImage();
  const [photo, setPhoto] = useState<PhotoSize | null>(null);
  const [crop, setCrop] = useState<SquareCrop | null>(null);
  useStatusBarStyle('light');

  if (!state?.photoUrl) return <Navigate to="/profile" replace />;

  const { photoUrl } = state;
  const loadPhoto = (size: PhotoSize) => {
    setPhoto(size);
    setCrop(profileCropRect(size.width, size.height));
  };
  const save = () => {
    if (!crop) return;
    changeImage.mutate(() => cropProfilePhoto(photoUrl, crop), { onSuccess: () => navigate(-1) });
  };

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-900 pt-[env(safe-area-inset-top)] pb-[max(2.125rem,env(safe-area-inset-bottom))]">
      <TopBar mode="dark" onBack={() => navigate(-1)} title="사진 자르기" />
      <div className="flex flex-1 flex-col gap-5 px-4">
        <CropViewfinder
          photoUrl={photoUrl}
          photo={photo}
          crop={crop}
          onCropChange={setCrop}
          onPhotoLoad={loadPhoto}
        />
        <p className="text-center text-body-s-medium text-white">
          원을 끌어 위치를, 두 손가락으로 크기를 맞춰요
        </p>
      </div>
      <div className="px-4">
        <Button onClick={save} disabled={!crop || changeImage.isPending}>
          완료
        </Button>
      </div>
    </main>
  );
}
