import { Navigate } from 'react-router';

import { GroupPicker, ShareFrame, ShotSummary, useGroupSelection } from '@/pages/camera/share-step';
import { useHomeBoard } from '@/services/home/use-home-board';
import { useSharePhoto } from '@/services/photos/use-share-photo';
import { useMyRooms } from '@/services/rooms/use-my-rooms';
import { useGoBack } from '@/shared/hooks/use-go-back';
import { QueryFallback } from '@/shared/ui/query-fallback';
import { useToast } from '@/shared/ui/toast';

import { toAddableGroups, toMyTodayPhoto } from './add-groups-mapper';

/** 처음에는 아무 그룹도 더 고르지 않습니다. 이미 올린 그룹만 잠긴 채 골라져 있습니다. */
const NOTHING_PICKED: readonly string[] = [];

/** 고른 그룹에 사진을 더 올리고, 끝나면 알린 뒤 들어오기 전 화면으로 돌아갑니다. */
function useAddGroups(photoId: string | undefined) {
  const goBack = useGoBack('/home', { hasTransition: true });
  const showToast = useToast();
  const { mutate, isPending, isSuccess } = useSharePhoto();

  return {
    isSending: isPending || isSuccess,
    goBack,
    send: (roomIds: string[]) => {
      if (!photoId) return;

      mutate(
        { photoId, roomIds },
        {
          onSuccess: () => {
            showToast(`그룹 ${roomIds.length}곳에 더 올렸어요`);
            goBack();
          },
        },
      );
    },
  };
}

/**
 * @description 이미 올린 오늘 사진을 다른 그룹에도 올리는 화면
 *
 * @remarks
 * 이미 올린 그룹은 골라진 채 잠겨 있고 풀 수 없습니다. 오늘 올린 사진이 없으면 홈으로 돌려보냅니다.
 * @internal
 * @name AddGroupsPage
 */
export function AddGroupsPage() {
  const board = useHomeBoard(toMyTodayPhoto);
  const rooms = useMyRooms(toAddableGroups);
  const { selectedIds, toggle, toggleAll } = useGroupSelection(
    rooms.data?.addableIds ?? NOTHING_PICKED,
    NOTHING_PICKED,
  );
  const { isSending, goBack, send } = useAddGroups(board.data?.id);
  const failed = board.data ? rooms : board;

  if (board.data === null) return <Navigate to="/home" replace />;

  return (
    <main className="relative flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <ShareFrame
        isSending={isSending}
        canSend={board.data !== undefined && selectedIds.size > 0}
        onBack={goBack}
        onSend={() => send([...selectedIds])}
      >
        {board.data ? (
          <ShotSummary photoUrl={board.data.photoUrl} caption={board.data.caption} />
        ) : null}
        {board.data && rooms.data ? (
          <fieldset disabled={isSending} className="min-w-0">
            <GroupPicker
              sections={rooms.data.sections}
              selectedIds={selectedIds}
              uploadedIds={rooms.data.uploadedIds}
              onToggle={toggle}
              onToggleAll={toggleAll}
            />
          </fieldset>
        ) : (
          <QueryFallback
            subject={board.data ? '그룹' : '사진'}
            isPending={failed.isPending}
            error={failed.error}
            onRetry={failed.refetch}
          />
        )}
      </ShareFrame>
    </main>
  );
}
