import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { roomsQueries } from '@/services/rooms/queries';
import { useLeaveRoom } from '@/services/rooms/use-room-settings';
import { useGoBack } from '@/shared/hooks/use-go-back';
import { useTransitionNavigate } from '@/shared/hooks/use-transition-navigate';
import { toDayKey } from '@/shared/lib/date';
import { Dialog } from '@/shared/ui/dialog';
import { ListCard, SettingsLinkRow } from '@/shared/ui/list-card';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { GroupProfile } from './GroupProfile';
import { InviteSheet } from './InviteSheet';
import { RoomFallback } from './RoomFallback';

/**
 * @description 그룹 내 설정 화면 (ROM-04)
 *
 * @remarks
 * 그룹 멤버 목록과 내 닉네임·그룹 이름·대표 이모지 수정 화면으로 가고, 친구 초대 시트를 열고, 그룹을 나갈 수 있습니다. 그룹 상세(`GET /rooms/{roomId}`)로 이름, 이모지, 개설일, 내 닉네임을 보여 줍니다. 나가기를 확인하면 서버에서 나간 뒤 그룹 리스트로 바꿔 끼웁니다.
 * @internal
 * @name GroupSettingsPage
 */
export function GroupSettingsPage() {
  const navigate = useNavigate();
  const transitionNavigate = useTransitionNavigate();
  const showToast = useToast();
  const [isInviteSheetOpen, setIsInviteSheetOpen] = useState(false);
  const [isLeaveDialogOpen, setIsLeaveDialogOpen] = useState(false);
  const { groupId = '' } = useParams();
  const room = useQuery(roomsQueries.detail(groupId));
  const leaveRoom = useLeaveRoom(groupId);
  const goBack = useGoBack(`/groups/${groupId}`, { hasTransition: true });

  if (!room.data) {
    return (
      <RoomFallback
        title="설정"
        isPending={room.isPending}
        error={room.error}
        onRetry={() => void room.refetch()}
        onBack={goBack}
      />
    );
  }

  const { name, emoji, myNickname, createdAt } = room.data;

  const leaveGroup = () => {
    setIsLeaveDialogOpen(false);
    leaveRoom.mutate(undefined, {
      onSuccess: () => {
        showToast('그룹에서 나왔어요');
        // 나간 그룹의 설정으로 뒤로 가기로 돌아오지 않도록 기록을 바꿔 넘어간다
        void navigate('/groups', { replace: true });
      },
    });
  };

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <TopBar onBack={goBack} title="설정" />
      <GroupProfile name={name} emoji={emoji} createdAt={toDayKey(new Date(createdAt))} />
      <div className="flex flex-col gap-4 px-4">
        <ListCard title="멤버">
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
        </ListCard>
        <ListCard title="내 설정">
          <SettingsLinkRow
            label="내 닉네임 변경"
            value={myNickname}
            hasChevron
            onClick={() => transitionNavigate('nickname')}
          />
        </ListCard>
        <ListCard title="그룹 관리">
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
        </ListCard>
        <ListCard>
          <SettingsLinkRow
            label="그룹 나가기"
            isDanger
            onClick={() => {
              if (!leaveRoom.isPending) setIsLeaveDialogOpen(true);
            }}
          />
        </ListCard>
      </div>
      <InviteSheet
        isOpen={isInviteSheetOpen}
        onClose={() => setIsInviteSheetOpen(false)}
        room={room.data}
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
