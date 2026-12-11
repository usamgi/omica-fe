import { useState } from 'react';
import { useNavigate } from 'react-router';

import { TopBar } from '@/shared/ui/top-bar';
import { useToast } from '@/shared/ui/toast';

import { MOCK_CALENDAR, MOCK_TODAY } from './mock/calendar';
import { MOCK_ALBUM_PHOTO, MOCK_CAMERA_PHOTO } from './mock/crop';
import { saveMockNickname } from './mock/nickname';
import { MOCK_PROFILE } from './mock/profile';
import { NicknameSheet } from './nickname';
import { useHasUnreadNotice } from './notice';
import { PhotoCalendar } from './photo-calendar';
import type { PhotoCropState } from './photo-crop';
import { ProfileInfo } from './ProfileInfo';
import { ProfileMenu, type ProfileMenuItem } from './ProfileMenu';
import { ProfilePhotoSheet } from './ProfilePhotoSheet';

/** 기본 이미지로 변경, 달 이동, 피드백 보내기가 갈 화면이나 데이터가 아직 없어서 띄우는 안내입니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';

/** 갈 화면이 있는 메뉴입니다. 여기 없는 메뉴는 준비 중 안내를 띄웁니다. */
const MENU_PATHS: Partial<Record<ProfileMenuItem, string>> = {
  설정: '/settings',
  공지사항: '/profile/notices',
};

/**
 * @description 프로필 화면
 *
 * @remarks
 * 하단 탭이 없는 화면입니다. 서버가 붙기 전에는 `mock/`의 프로필과 2026년 11월 달력을 보여 주고, 바꾼 닉네임은 화면을 떠나면 사라집니다. 닉네임을 "실패"로 바꾸면 저장이 실패합니다.
 * @internal
 * @name ProfilePage
 */
export function ProfilePage() {
  const navigate = useNavigate();
  const hasUnreadNotice = useHasUnreadNotice();
  const showToast = useToast();
  const [isPhotoSheetOpen, setIsPhotoSheetOpen] = useState(false);
  const [nickname, setNickname] = useState(MOCK_PROFILE.nickname);
  const [isNicknameSheetOpen, setIsNicknameSheetOpen] = useState(false);

  const showNotReady = () => showToast(NOT_READY_MESSAGE, { hasCheck: false });
  const closePhotoSheet = () => setIsPhotoSheetOpen(false);
  const openDay = (day: number) => {
    const { year, month } = MOCK_CALENDAR;
    const pad = (value: number) => String(value).padStart(2, '0');
    navigate(`/profile/photos/${year}-${pad(month)}-${pad(day)}`);
  };

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <div className="flex flex-col gap-2">
        <TopBar onBack={() => navigate(-1)} title="프로필" />
        <ProfileInfo
          profile={{ ...MOCK_PROFILE, nickname }}
          onEditAvatar={() => setIsPhotoSheetOpen(true)}
          onEditNickname={() => setIsNicknameSheetOpen(true)}
        />
      </div>
      <div className="flex flex-col gap-4 px-4">
        <PhotoCalendar
          calendar={MOCK_CALENDAR}
          today={MOCK_TODAY}
          onPrevMonth={showNotReady}
          onNextMonth={showNotReady}
          onOpenDay={openDay}
        />
        <ProfileMenu
          hasUnreadNotice={hasUnreadNotice}
          onSelect={(item) => {
            const path = MENU_PATHS[item];
            if (path) navigate(path);
            else showNotReady();
          }}
        />
      </div>
      <ProfilePhotoSheet
        isOpen={isPhotoSheetOpen}
        onClose={closePhotoSheet}
        onSelect={(action) => {
          closePhotoSheet();
          if (action === 'default') {
            showNotReady();
            return;
          }
          const photoUrl = action === 'album' ? MOCK_ALBUM_PHOTO : MOCK_CAMERA_PHOTO;
          navigate('/profile/photo-crop', { state: { photoUrl } satisfies PhotoCropState });
        }}
      />
      <NicknameSheet
        isOpen={isNicknameSheetOpen}
        nickname={nickname}
        onClose={() => setIsNicknameSheetOpen(false)}
        onSubmit={async (next) => {
          await saveMockNickname(next);
          setNickname(next);
          setIsNicknameSheetOpen(false);
        }}
      />
    </main>
  );
}
