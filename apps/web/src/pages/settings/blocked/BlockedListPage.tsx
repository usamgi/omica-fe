import { useState } from 'react';
import { useNavigate } from 'react-router';

import type { BlockedUser } from '@/pages/settings/settings-types';
import { useBlockedMembers } from '@/services/blocks/use-blocked-members';
import { useUnblockMember } from '@/services/blocks/use-unblock-member';
import { Dialog } from '@/shared/ui/dialog';
import { QueryFallback } from '@/shared/ui/query-fallback';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { toBlockedUsers } from './blocked-user-mapper';
import { BlockedUserCard } from './BlockedUserCard';
import { useSlideIntoPlace } from './use-slide-into-place';

/** 푼 사람 카드가 흐려지며 사라지는 시간. 팝업이 닫히는 시간과 같습니다. */
export const CARD_LEAVE_MS = 200;

/**
 * @description 차단 목록 화면 (SET-04)
 *
 * @remarks
 * 설정의 "차단 목록"으로 들어옵니다. 해제를 누르면 확인 팝업(SET-04b)이 뜨고, 풀면 카드가 사라진 뒤 아래 카드들이 빈자리로 미끄러져 올라오고 토스트가 뜹니다(SET-04c). 마지막 한 명을 풀면 빈 상태(SET-04d)가 됩니다.
 * 목록은 서버에서 읽고, 해제하면 카드가 사라진 뒤 서버에 보냅니다. 풀지 못하면 카드를 되돌리고 토스트로 알립니다. 상대에게 알리는 일은 없습니다.
 * @internal
 * @name BlockedListPage
 */
export function BlockedListPage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const { data: users, isPending, error, refetch } = useBlockedMembers(toBlockedUsers);
  const { mutate: unblock } = useUnblockMember();
  // 팝업이 닫히는 동안에도 제목이 남아 있도록, 연 사람은 닫아도 지우지 않는다
  const [target, setTarget] = useState<BlockedUser | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [leavingId, setLeavingId] = useState<string | null>(null);
  const { capture, register } = useSlideIntoPlace(users);

  const openDialog = (user: BlockedUser) => {
    setTarget(user);
    setIsDialogOpen(true);
  };
  const confirmUnblock = () => {
    if (!target) return;
    setIsDialogOpen(false);
    setLeavingId(target.id);
    setTimeout(() => {
      // 사라진 카드가 자리를 지키는 동안 위치를 재 두면, 서버가 풀어 줘 목록에서 빠질 때 아래 카드들이 미끄러져 올라온다
      capture();
      unblock(target.id, {
        onSuccess: () => showToast('차단을 풀었어요'),
        onSettled: () => setLeavingId(null),
      });
    }, CARD_LEAVE_MS);
  };

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <TopBar onBack={() => navigate(-1)} title="차단 목록" />
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        {!users ? (
          <QueryFallback
            subject="차단 목록"
            isPending={isPending}
            error={error}
            onRetry={refetch}
          />
        ) : users.length > 0 ? (
          <ul aria-label="차단한 사람" className="flex flex-col gap-4">
            {users.map((user) => (
              <BlockedUserCard
                key={user.id}
                ref={register(user.id)}
                user={user}
                isLeaving={user.id === leavingId}
                onUnblock={openDialog}
              />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center gap-2 pt-67 text-center">
            <p className="text-body-m-semibold text-grey-900">차단한 계정이 없어요</p>
            <p className="text-body-s-medium text-grey-400">
              사진 상세나 댓글의 ⋯ 에서 차단할 수 있어요
            </p>
          </div>
        )}
      </div>
      <Dialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        title={`${target?.nickname ?? ''}님 차단을\u00A0풀까요?`}
        description={`서로의 사진과 반응, 댓글이 다시 보여요\n${target?.nickname ?? ''}님에게는 알리지 않아요`}
        cancelLabel="취소"
        confirmLabel="해제"
        onConfirm={confirmUnblock}
      />
    </main>
  );
}
