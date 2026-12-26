import { useState } from 'react';
import { useNavigate } from 'react-router';

import type { LoginPageState } from '@/pages/login/login-state';
import { useBlockedMembers } from '@/services/blocks/use-blocked-members';
import { useEndSession } from '@/shared/auth/use-end-session';
import { useGoBack } from '@/shared/hooks/use-go-back';
import { Dialog } from '@/shared/ui/dialog';
import { ListCard, SettingsLinkRow } from '@/shared/ui/list-card';
import { TopBar } from '@/shared/ui/top-bar';

import { AccountCard } from './AccountCard';
import { countBlockedUsers } from './blocked/blocked-user-mapper';
import { NotificationCard } from './NotificationCard';

const APP_VERSION = '1.0.0';

/**
 * @description 설정 화면
 *
 * @remarks
 * 프로필 메뉴의 "설정"으로 들어옵니다. 알림 설정(`NotificationCard`)과 연결된 소셜 계정(`AccountCard`)은 서버에서 읽고 바꿉니다. 로그아웃은 서버에 따로 알리지 않고 이 기기의 로그인 토큰과 화면 데이터 캐시를 지운 뒤 로그인 화면으로 넘어갑니다.
 * @internal
 * @name SettingsPage
 */
export function SettingsPage() {
  const navigate = useNavigate();
  const { data: blockedCount } = useBlockedMembers(countBlockedUsers);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const endSession = useEndSession();
  const goBack = useGoBack('/profile');

  const logout = () => {
    // 로그아웃한 뒤 뒤로 가기로 설정에 돌아오지 않도록 기록을 바꿔 넘어간다
    navigate('/login', { replace: true, state: { isLoggedOut: true } satisfies LoginPageState });
    endSession();
  };

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <TopBar onBack={goBack} title="설정" />
      <div className="flex flex-col gap-4 px-4">
        <NotificationCard />
        <AccountCard />
        <ListCard>
          <SettingsLinkRow
            label="차단 목록"
            value={blockedCount === undefined ? undefined : `${blockedCount}명`}
            hasChevron
            onClick={() => navigate('/settings/blocked')}
          />
        </ListCard>
        <ListCard>
          <SettingsLinkRow label="로그아웃" onClick={() => setIsLogoutDialogOpen(true)} />
          <SettingsLinkRow
            label="탈퇴하기"
            isDanger
            onClick={() => navigate('/settings/withdraw')}
          />
        </ListCard>
        <ListCard>
          <SettingsLinkRow
            label="이용약관"
            hasChevron
            onClick={() => navigate('/settings/terms/service')}
          />
          <SettingsLinkRow
            label="개인정보처리방침"
            hasChevron
            onClick={() => navigate('/settings/terms/privacy')}
          />
        </ListCard>
        <p className="text-center text-caption-m-regular text-grey-400">Omica {APP_VERSION}</p>
      </div>
      <Dialog
        isOpen={isLogoutDialogOpen}
        onClose={() => setIsLogoutDialogOpen(false)}
        title="로그아웃할까요?"
        description={'사진과 기록은 그대로 남아요\n다시 로그인하면 이어서 찍을 수 있어요'}
        cancelLabel="취소"
        confirmLabel="로그아웃"
        onConfirm={logout}
      />
    </main>
  );
}
