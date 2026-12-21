import { useState } from 'react';
import { useNavigate } from 'react-router';

import type { MyInfo, PhotoCalendarResponse } from '@/services/members/member-types';
import { useDeleteProfileImage } from '@/services/members/use-delete-profile-image';
import { useMyInfo } from '@/services/members/use-my-info';
import { usePhotoCalendar } from '@/services/members/use-photo-calendar';
import { useUpdateNickname } from '@/services/members/use-update-nickname';
import { useHasUnreadNotice } from '@/services/notices/use-has-unread-notice';
import { toDayKey } from '@/shared/lib/date';
import { TopBar } from '@/shared/ui/top-bar';

import { canOpenDeviceCamera } from './device-camera';
import { openFeedbackForm } from './feedback-form';
import { NicknameSheet } from './nickname';
import { PhotoCalendar, PhotoCalendarError } from './photo-calendar';
import { shiftMonth, toCalendarMonth } from './photo-calendar/calendar-month';
import type { PhotoCropState } from './photo-crop';
import { toPickedPhotoUrl } from './picked-photo-url';
import { ProfileInfo, ProfileInfoFallback } from './ProfileInfo';
import { ProfileMenu, type ProfileMenuItem } from './ProfileMenu';
import { ProfilePhotoSheet } from './ProfilePhotoSheet';
import type { CalendarPhotos, Profile } from './profile-types';

/** 앱 안의 화면으로 가는 메뉴입니다. 피드백 보내기는 구글폼을 엽니다. */
const MENU_PATHS: Record<Exclude<ProfileMenuItem, '피드백 보내기'>, string> = {
  설정: '/settings',
  공지사항: '/profile/notices',
};

/** 서버의 내 정보를 프로필 위쪽에 보일 모양으로 바꿉니다. */
function toProfile({ nickname, profileImageUrl, photoCount }: MyInfo): Profile {
  return { nickname, avatarUrl: profileImageUrl, photoCount };
}

/** 서버의 사진 달력을 날짜별로 찾기 쉬운 모양으로 바꿉니다. */
function toCalendarPhotos({ photoCount, days }: PhotoCalendarResponse): CalendarPhotos {
  return {
    photoCount,
    photosByDay: Object.fromEntries(
      days.map(({ day, thumbnailUrl, count }) => [day, { thumbnailUrl, count }]),
    ),
  };
}

/**
 * @description 프로필 화면
 *
 * @remarks
 * 하단 탭이 없는 화면입니다. 내 정보(프로필 사진, 닉네임, 올린 사진 수)는 서버에서 읽고, 바꾼 닉네임과 프로필 사진은 서버에 저장합니다. 프로필 사진은 앨범이나 카메라로 골라 자르기 화면으로 넘기고(데스크톱 브라우저의 사진 찍기는 웹캠 촬영 화면), 기본 이미지로 되돌릴 수도 있습니다. 사진 달력은 이번 달에서 시작해 11달 전까지 넘겨 보고, 달마다 서버에서 읽습니다. 피드백 보내기는 구글폼을 새 창(앱에서는 기기 기본 브라우저)으로 엽니다.
 * @internal
 * @name ProfilePage
 */
export function ProfilePage() {
  const navigate = useNavigate();
  const hasUnreadNotice = useHasUnreadNotice();
  const [isPhotoSheetOpen, setIsPhotoSheetOpen] = useState(false);
  const myInfo = useMyInfo(toProfile);
  const updateNickname = useUpdateNickname();
  const deleteProfileImage = useDeleteProfileImage();
  const profile = myInfo.data;
  const [isNicknameSheetOpen, setIsNicknameSheetOpen] = useState(false);
  // 화면에 들어온 때를 오늘로 고정해, 자정을 넘겨도 보던 달 범위가 바뀌지 않게 한다
  const [today] = useState(() => new Date());
  const [shownMonth, setShownMonth] = useState(() => toCalendarMonth(today));
  const calendar = usePhotoCalendar(shownMonth.year, shownMonth.month, toCalendarPhotos);

  const closePhotoSheet = () => setIsPhotoSheetOpen(false);
  const openDay = (day: number) => {
    const { year, month } = shownMonth;
    navigate(`/profile/photos/${toDayKey(new Date(year, month - 1, day))}`);
  };

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <div className="flex flex-col gap-2">
        <TopBar onBack={() => navigate(-1)} title="프로필" />
        {profile ? (
          <ProfileInfo
            profile={profile}
            onEditAvatar={() => setIsPhotoSheetOpen(true)}
            onEditNickname={() => setIsNicknameSheetOpen(true)}
          />
        ) : (
          <ProfileInfoFallback
            isPending={!myInfo.error}
            error={myInfo.error}
            onRetry={() => void myInfo.refetch()}
          />
        )}
      </div>
      <div className="flex flex-col gap-4 px-4">
        <PhotoCalendar
          shownMonth={shownMonth}
          photos={calendar.data}
          today={today}
          onPrevMonth={() => setShownMonth((current) => shiftMonth(current, -1))}
          onNextMonth={() => setShownMonth((current) => shiftMonth(current, 1))}
          onOpenDay={openDay}
        />
        {calendar.error ? (
          <PhotoCalendarError error={calendar.error} onRetry={() => void calendar.refetch()} />
        ) : null}
        <ProfileMenu
          hasUnreadNotice={hasUnreadNotice}
          onSelect={(item) => {
            if (item === '피드백 보내기') openFeedbackForm();
            else navigate(MENU_PATHS[item]);
          }}
        />
      </div>
      <ProfilePhotoSheet
        isOpen={isPhotoSheetOpen}
        onClose={closePhotoSheet}
        onPick={(photo) => {
          const photoUrl = toPickedPhotoUrl(photo);
          navigate('/profile/photo-crop', { state: { photoUrl } satisfies PhotoCropState });
        }}
        onResetToDefault={() => deleteProfileImage.mutate()}
        onTakePhotoWithWebcam={
          canOpenDeviceCamera(
            navigator.userAgent,
            window.matchMedia?.('(pointer: coarse)').matches ?? false,
          )
            ? undefined
            : () => navigate('/profile/photo-camera')
        }
      />
      {/* 시트는 열 때의 닉네임으로 입력칸을 채우므로 내 정보를 읽은 뒤에 그린다 */}
      {profile ? (
        <NicknameSheet
          isOpen={isNicknameSheetOpen}
          nickname={profile.nickname}
          onClose={() => setIsNicknameSheetOpen(false)}
          onSubmit={async (next) => {
            await updateNickname.mutateAsync(next);
            setIsNicknameSheetOpen(false);
          }}
        />
      ) : null}
    </main>
  );
}
