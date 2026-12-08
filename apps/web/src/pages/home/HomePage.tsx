import { useLocation, useNavigate } from 'react-router';

import { useToast } from '@/shared/ui/toast';

import { Board, BoardViewport } from './board';
import { HomeTopBar } from './HomeTopBar';
import { pickMockBoard } from './mock/board';
import { MOCK_HAS_NEW_NOTIFICATION, MOCK_MISSION } from './mock/home';
import { TodayWord } from './today-word';

/** 촬영 화면과 사진 상세가 아직 없어서, 이동하는 대신 띄우는 안내입니다. 이동하면 빠져나올 길 없는 빈 화면이 됩니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';

/**
 * @description 홈 화면
 *
 * @remarks
 * 하단 탭은 `TabLayout`이 붙입니다. 서버가 붙기 전에는 주소의 `?mock=before|after|few|empty`로 프레임 보드 상태를 고릅니다.
 * @internal
 * @name HomePage
 */
export function HomePage() {
  const { search } = useLocation();
  const navigate = useNavigate();
  const showToast = useToast();
  const board = pickMockBoard(search);

  return (
    <main className="relative h-full overflow-hidden bg-grey-50">
      <BoardViewport>
        <Board
          board={board}
          onShoot={() => showToast(NOT_READY_MESSAGE, { hasCheck: false })}
          onOpenPhoto={() => showToast(NOT_READY_MESSAGE, { hasCheck: false })}
          onOpenHiddenPhoto={() => showToast('내 사진을 올리면 열려요', { hasCheck: false })}
          onInvite={() => navigate('/groups/invite')}
        />
      </BoardViewport>
      <div className="absolute inset-x-0 top-0 z-10 flex flex-col gap-1.5 pt-[env(safe-area-inset-top)]">
        <HomeTopBar hasNewNotification={MOCK_HAS_NEW_NOTIFICATION} />
        <div className="px-4">
          <TodayWord mission={MOCK_MISSION} isInitiallyFolded={board.friendCount === 0} />
        </div>
      </div>
    </main>
  );
}
