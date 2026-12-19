import { useNavigate } from 'react-router';

import { CameraView } from '@/pages/camera/camera-view';
import type { PhotoCropState } from '@/pages/profile/photo-crop';
import { toPickedPhotoUrl } from '@/pages/profile/picked-photo-url';
import { useStatusBarStyle } from '@/shared/lib/use-status-bar-style';
import { TopBar } from '@/shared/ui/top-bar';

/**
 * @description 데스크톱 브라우저에서 프로필 사진을 웹캠으로 찍는 화면
 *
 * @remarks
 * 데스크톱 브라우저는 파일 입력의 `capture`를 무시해 기기 카메라가 열리지 않으므로, 프로필 사진 시트의 "사진 찍기"가 이 화면으로 옵니다.
 * 촬영 부분은 오늘의 미션 촬영 화면의 `CameraView`를 그대로 씁니다. 찍으면 이 화면을 자르기 화면으로 바꿔 끼워, 자르기에서 뒤로 가면 프로필로 돌아갑니다.
 * @internal
 * @name ProfileCameraPage
 */
export function ProfileCameraPage() {
  const navigate = useNavigate();
  useStatusBarStyle('light');

  return (
    <main className="relative flex h-full flex-col bg-grey-900 pt-[env(safe-area-inset-top)]">
      <TopBar mode="dark" onBack={() => navigate(-1)} title="사진 찍기" />
      <CameraView
        onCapture={(photo) => {
          const photoUrl = toPickedPhotoUrl(photo);
          navigate('/profile/photo-crop', {
            replace: true,
            state: { photoUrl } satisfies PhotoCropState,
          });
        }}
      />
    </main>
  );
}
