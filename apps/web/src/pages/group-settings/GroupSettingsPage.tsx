import { useState } from 'react';
import { useNavigate } from 'react-router';

import {
  startScreenTransition,
  useTransitionNavigate,
} from '@/shared/hooks/use-transition-navigate';
import { useGroupProfileStore } from '@/shared/stores/group-profile';
import { Dialog } from '@/shared/ui/dialog';
import { SettingsCard, SettingsLinkRow } from '@/shared/ui/settings-card';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { GroupProfile } from './GroupProfile';
import { InviteSheet } from './InviteSheet';
import { MOCK_GROUP } from './mock/group';

/**
 * @description 그룹 내 설정 화면 (ROM-04)
 *
 * @remarks
 * 그룹 멤버 목록과 내 닉네임·그룹 이름·대표 이모지 수정 화면으로 가고, 친구 초대 시트를 열고, 그룹을 나갈 수 있습니다. 서버가 붙기 전에는 `mock/`의 그룹을 보여 주고, 나가기도 서버 요청 없이 그룹 리스트로만 넘어갑니다.
 * @internal
 * @name GroupSettingsPage
 */
export function GroupSettingsPage() {
  const navigate = useNavigate();
  const transitionNavigate = useTransitionNavigate();
  const showToast = useToast();
  const [isInviteSheetOpen, setIsInviteSheetOpen] = useState(false);
  const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false);
  const name = useGroupProfileStore((state) => state.name);
  const emoji = useGroupProfileStore((state) => state.emoji);
  const myNickname = useGroupProfileStore((state) => state.myNickname);

  const leaveGroup = () => {
    showToast('그룹에서 나왔어요');
    // 나간 그룹의 설정으로 뒤로 가기로 돌아오지 않도록 기록을 바꿔 넘어간다
    void navigate('/groups', { replace: true });
  };

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <TopBar onBack={() => startScreenTransition('back', () => void navigate(-1))} title="설정" />
      <GroupProfile name={name} emoji={emoji} createdAt={MOCK_GROUP.createdAt} />
      <div className="flex flex-col gap-4 px-4">
        <SettingsCard title="멤버">
          <SettingsLinkRow
            label="그룹 멤버"
            hasChevron
            onClick={() => transitionNavigate('members')}
          />
          <SettingsLinkRow
            label="친구 초대하기"
            hasChevron
            onClick={() => setIsInviteSheetOpen(true)}
          />
        </SettingsCard>
        <SettingsCard title="내 설정">
          <SettingsLinkRow
            label="내 닉네임 변경"
            value={myNickname}
            hasChevron
            onClick={() => transitionNavigate('nickname')}
          />
        </SettingsCard>
        <SettingsCard title="그룹 관리">
          <SettingsLinkRow
            label="그룹 이름 변경"
            value={name}
            hasChevron
            onClick={() => transitionNavigate('name')}
          />
          <SettingsLinkRow
            label="그룹 대표 이모지 변경"
            value={emoji}
            hasChevron
            onClick={() => transitionNavigate('emoji')}
          />
        </SettingsCard>
        <SettingsCard>
          <SettingsLinkRow
            label="그룹 나가기"
            isDanger
            onClick={() => setIsLeaveDialogOpen(true)}
          />
        </SettingsCard>
      </div>
      <InviteSheet
        isOpen={isInviteSheetOpen}
        onClose={() => setIsInviteSheetOpen(false)}
        groupName={name}
        emoji={emoji}
        nickname={myNickname}
      />
      <Dialog
        isOpen={isLeaveDialogOpen}
        onClose={() => setIsLeaveDialogOpen(false)}
        title="그룹을 나갈까요?"
        description={'재입장은 다음 날부터 가능하며,\n이전 그룹 기록은 다시 볼 수 없어요'}
        cancelLabel="취소"
        confirmLabel="그룹 나가기"
        onConfirm={leaveGroup}
      />
    </main>
  );
}
