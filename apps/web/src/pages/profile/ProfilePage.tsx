import { useNavigate } from 'react-router';

import { TopBar } from '@/shared/ui/top-bar';
import { useToast } from '@/shared/ui/toast';

import { MOCK_PROFILE } from './mock/profile';
import { ProfileInfo } from './ProfileInfo';
import { ProfileMenu } from './ProfileMenu';

/** 사진 변경, 닉네임 수정, 메뉴가 갈 화면이 아직 없어서, 이동하는 대신 띄우는 안내입니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';

/**
 * @description 프로필 화면
 *
 * @remarks
 * 하단 탭이 없는 화면입니다. 서버가 붙기 전에는 `MOCK_PROFILE`을 보여 줍니다. 사진 달력은 #34에서 내 정보와 메뉴 사이에 들어갑니다.
 * @internal
 * @name ProfilePage
 */
export function ProfilePage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const showNotReady = () => showToast(NOT_READY_MESSAGE, { hasCheck: false });

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <div className="flex flex-col gap-2">
        <TopBar onBack={() => navigate(-1)} title="프로필" />
        <ProfileInfo
          profile={MOCK_PROFILE}
          onEditAvatar={showNotReady}
          onEditNickname={showNotReady}
        />
      </div>
      <div className="px-4">
        <ProfileMenu onSelect={showNotReady} />
      </div>
    </main>
  );
}
