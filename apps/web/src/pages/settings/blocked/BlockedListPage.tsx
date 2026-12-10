import { useState } from 'react';
import { useNavigate } from 'react-router';

import type { BlockedUser } from '@/pages/settings/settings-types';
import { Dialog } from '@/shared/ui/dialog';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { useBlockedUsersStore } from './blocked-users-store';
import { BlockedUserCard } from './BlockedUserCard';
import { useSlideIntoPlace } from './use-slide-into-place';

/** 푼 사람 카드가 흐려지며 사라지는 시간. 팝업이 닫히는 시간과 같습니다. */
export const CARD_LEAVE_MS = 200;
/** 뒤로 갈 때 화면이 밀려 나가는 시간. `animate-screen-exit`의 가장 긴 움직임과 같습니다. */
export const SCREEN_EXIT_MS = 300;

/**
 * @description 차단 목록 화면 (SET-04)
 *
 * @remarks
 * 설정의 "차단 목록"으로 들어옵니다. 해제를 누르면 확인 팝업(SET-04b)이 뜨고, 풀면 카드가 사라진 뒤 아래 카드들이 빈자리로 미끄러져 올라오고 토스트가 뜹니다(SET-04c). 마지막 한 명을 풀면 빈 상태(SET-04d)가 됩니다.
 * 서버가 붙기 전에는 `mock/blocked-users.ts`로 시작하고, 상대에게 알리는 일은 없습니다.
 * @internal
 * @name BlockedListPage
 */
export function BlockedListPage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const users = useBlockedUsersStore((state) => state.users);
  const unblock = useBlockedUsersStore((state) => state.unblock);
  // 팝업이 닫히는 동안에도 제목이 남아 있도록, 연 사람은 닫아도 지우지 않는다
  const [target, setTarget] = useState<BlockedUser | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [leavingId, setLeavingId] = useState<string | null>(null);
  const [isExiting, setIsExiting] = useState(false);
  const { capture, register } = useSlideIntoPlace(users);

  const goBack = () => {
    if (isExiting) return;
    setIsExiting(true);
    setTimeout(() => navigate(-1), SCREEN_EXIT_MS);
  };
  const openDialog = (user: BlockedUser) => {
    setTarget(user);
    setIsDialogOpen(true);
  };
  const confirmUnblock = () => {
    if (!target) return;
    setIsDialogOpen(false);
    setLeavingId(target.id);
    setTimeout(() => {
      capture();
      unblock(target.id);
      setLeavingId(null);
      showToast('차단을 풀었어요');
    }, CARD_LEAVE_MS);
  };

  return (
    <main
      className={`flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)] motion-reduce:animate-none ${isExiting ? 'animate-screen-exit' : 'animate-screen-enter'}`}
    >
      <TopBar onBack={goBack} title="차단 목록" />
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        {users.length > 0 ? (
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
