import { useId, useState } from 'react';
import { useNavigate } from 'react-router';

import type { LoginPageState } from '@/pages/login/login-state';
import { tokenStorage } from '@/shared/auth/token-storage';
import { useTransitionNavigate } from '@/shared/hooks/use-transition-navigate';
import { Dialog } from '@/shared/ui/dialog';
import { SettingsCard, SettingsLinkRow } from '@/shared/ui/settings-card';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { AccountRow } from './AccountRow';
import { useBlockedUsersStore } from './blocked/blocked-users-store';
import { MOCK_APP_VERSION, MOCK_SETTINGS } from './mock/settings';
import { Switch } from './Switch';

/** 계정 연동이 갈 화면이나 서버가 아직 없어서 띄우는 안내입니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';

/**
 * @description 설정 화면
 *
 * @remarks
 * 프로필 메뉴의 "설정"으로 들어옵니다. 서버가 붙기 전에는 `mock/`의 값을 보여 주고, 알림 스위치는 화면 안에서만 바뀝니다. 로그아웃은 이 기기의 로그인 토큰만 지우고 로그인 화면으로 넘어갑니다. 서버 요청과 푸시 알림 중단은 아직 없습니다.
 * @internal
 * @name SettingsPage
 */
export function SettingsPage() {
  const navigate = useNavigate();
  const transitionNavigate = useTransitionNavigate();
  const showToast = useToast();
  const blockedCount = useBlockedUsersStore((state) => state.users.length);
  const notificationLabelId = useId();
  const notificationDescriptionId = useId();
  const [isNotificationOn, setIsNotificationOn] = useState(MOCK_SETTINGS.isNotificationOn);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);

  const showNotReady = () => showToast(NOT_READY_MESSAGE, { hasCheck: false });
  const logout = () => {
    tokenStorage.clear();
    // 로그아웃한 뒤 뒤로 가기로 설정에 돌아오지 않도록 기록을 바꿔 넘어간다
    navigate('/login', { replace: true, state: { isLoggedOut: true } satisfies LoginPageState });
  };

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <TopBar onBack={() => navigate(-1)} title="설정" />
      <div className="flex flex-col gap-4 px-4">
        <SettingsCard title="알림">
          <li className="flex items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p id={notificationLabelId} className="text-body-l-semibold text-grey-900">
                알림 받기
              </p>
              <p id={notificationDescriptionId} className="text-caption-m-regular text-grey-400">
                오늘의 단어 도착 · 친구 소식을 알려줘요
              </p>
            </div>
            <Switch
              isOn={isNotificationOn}
              onChange={setIsNotificationOn}
              labelId={notificationLabelId}
              descriptionId={notificationDescriptionId}
            />
          </li>
        </SettingsCard>
        <SettingsCard title="계정">
          {MOCK_SETTINGS.accounts.map((account) => (
            <AccountRow key={account.provider} account={account} onToggleLink={showNotReady} />
          ))}
        </SettingsCard>
        <SettingsCard>
          <SettingsLinkRow
            label="차단 목록"
            value={`${blockedCount}명`}
            hasChevron
            onClick={() => transitionNavigate('/settings/blocked')}
          />
        </SettingsCard>
        <SettingsCard>
          <SettingsLinkRow label="로그아웃" onClick={() => setIsLogoutDialogOpen(true)} />
          <SettingsLinkRow
            label="탈퇴하기"
            isDanger
            onClick={() => navigate('/settings/withdraw')}
          />
        </SettingsCard>
        <SettingsCard>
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
        </SettingsCard>
        <p className="text-center text-caption-m-regular text-grey-400">Omica {MOCK_APP_VERSION}</p>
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
