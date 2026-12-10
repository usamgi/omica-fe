import { lazy, Suspense, useRef, useState } from 'react';
import { useLocation } from 'react-router';

import { useTransitionNavigate } from '@/shared/hooks/use-transition-navigate';
import { useToast } from '@/shared/ui/toast';

import { AddRoomSheet } from './AddRoomSheet';
import { Board, BoardViewport } from './board';
import { useIntro, willPlayIntro } from './intro';
import { HomeTopBar } from './HomeTopBar';
import { pickMockBoard } from './mock/board';
import { MOCK_HAS_NEW_NOTIFICATION, MOCK_MISSION } from './mock/home';
import { TodayWord } from './today-word';
import { useSentShotLanding } from './use-sent-shot-landing';

/** 사진 상세, 방 만들기, 초대 링크 입력이 아직 없어서 이동하는 대신 띄우는 안내입니다. 이동하면 빠져나올 길 없는 빈 화면이 됩니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';

/** 로컬 개발 서버에서만 불러옵니다. 위에서 정적으로 import하면 운영 번들에 개발용 패널이 실립니다. */
const DevPanel = import.meta.env.DEV
  ? lazy(() => import('./dev/DevPanel').then((module) => ({ default: module.DevPanel })))
  : null;

interface HomeHeaderProps {
  /** 친구가 없으면 단어 카드를 접은 채로 시작합니다. 다만 인트로는 늘 카드가 3:4로 펼쳐지는 장면부터 보여야 해서, 인트로를 트는 진입이면 친구가 없어도 펼친 채 시작합니다. */
  hasNoFriends: boolean;
  /** 촬영 화면에서 보내고 돌아온 홈이면 `true`. 이때는 인트로를 틀지 않습니다. */
  isLanding: boolean;
}

/** 홈 위쪽의 상단 막대와 오늘의 단어 카드입니다. */
function HomeHeader({ hasNoFriends, isLanding }: HomeHeaderProps) {
  const [isIntroEntry] = useState(() => willPlayIntro(isLanding));

  return (
    <div className="absolute inset-x-0 top-0 z-10 flex flex-col gap-1.5 pt-[env(safe-area-inset-top)]">
      <HomeTopBar hasNewNotification={MOCK_HAS_NEW_NOTIFICATION} />
      <div className="px-4">
        <TodayWord
          key={hasNoFriends ? 'no-friends' : 'friends'}
          mission={MOCK_MISSION}
          isInitiallyFolded={hasNoFriends && !isIntroEntry}
        />
      </div>
    </div>
  );
}

/** 마운트될 때 한 번 하얗게 번쩍입니다. 찍을 때마다 번쩍이려면 호출부가 `key`를 바꿔야 합니다. */
function ShotFlash() {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 bg-white opacity-0 motion-safe:animate-shot-flash" />
  );
}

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
  const navigate = useTransitionNavigate();
  const showToast = useToast();
  const [board, setBoard] = useState(() => pickMockBoard(search));
  const [shotCount, setShotCount] = useState(0);
  const { shownBoard, landingCount, isLanding } = useSentShotLanding(board, shotCount);
  const showNotReady = () => showToast(NOT_READY_MESSAGE, { hasCheck: false });

  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const closeAddRoomWithNotice = () => {
    setIsAddRoomOpen(false);
    showNotReady();
  };

  const [introReplayCount, setIntroReplayCount] = useState(0);
  const mainRef = useRef<HTMLElement>(null);
  useIntro(mainRef, introReplayCount, isLanding);

  return (
    <main ref={mainRef} className="relative h-full overflow-hidden bg-grey-50">
      <BoardViewport>
        <Board
          board={shownBoard}
          onShoot={() => navigate('/camera')}
          onOpenPhoto={showNotReady}
          onOpenLockedPhoto={() => showToast('내 사진을 올리면 열려요', { hasCheck: false })}
          onInvite={() => setIsAddRoomOpen(true)}
          shotCount={landingCount}
        />
      </BoardViewport>
      <HomeHeader hasNoFriends={board.friendCount === 0} isLanding={isLanding} />
      {landingCount > 0 ? <ShotFlash key={landingCount} /> : null}
      <AddRoomSheet
        isOpen={isAddRoomOpen}
        onClose={() => setIsAddRoomOpen(false)}
        onCreateRoom={closeAddRoomWithNotice}
        onJoinWithLink={closeAddRoomWithNotice}
      />
      {DevPanel ? (
        <Suspense fallback={null}>
          <DevPanel
            board={board}
            onChange={setBoard}
            onShot={() => setShotCount((count) => count + 1)}
            onReplayIntro={() => setIntroReplayCount((count) => count + 1)}
          />
        </Suspense>
      ) : null}
    </main>
  );
}
