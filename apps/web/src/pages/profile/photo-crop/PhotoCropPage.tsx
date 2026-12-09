import { Navigate, useLocation, useNavigate } from 'react-router';

import { Button } from '@/shared/ui/button';
import { TopBar } from '@/shared/ui/top-bar';

import { CropViewfinder } from './CropViewfinder';

export interface PhotoCropState {
  photoUrl: string;
}

/**
 * @description 프로필 사진 자르기 화면
 *
 * @remarks
 * 프로필 사진 변경 시트에서 고른 사진을 `location.state`로 받습니다. 사진 없이 들어오면 프로필로 돌려보냅니다.
 * 원 옮기기, 크기 맞추기, 자른 사진 저장은 아직 없어서 완료를 누르면 돌아가기만 합니다.
 * @internal
 * @name PhotoCropPage
 */
export function PhotoCropPage() {
  const navigate = useNavigate();
  const state = useLocation().state as PhotoCropState | null;

  if (!state?.photoUrl) return <Navigate to="/profile" replace />;

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-900 pt-[env(safe-area-inset-top)] pb-[max(2.125rem,env(safe-area-inset-bottom))]">
      <TopBar mode="dark" onBack={() => navigate(-1)} title="사진 자르기" />
      <div className="flex flex-1 flex-col gap-5 px-4">
        <CropViewfinder photoUrl={state.photoUrl} />
        <p className="text-center text-body-s-medium text-white">
          원을 끌어 위치를, 두 손가락으로 크기를 맞춰요
        </p>
      </div>
      <div className="px-4">
        <Button onClick={() => navigate(-1)}>완료</Button>
      </div>
    </main>
  );
}
