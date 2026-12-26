import {
  type ComponentProps,
  type Dispatch,
  type Ref,
  type RefObject,
  lazy,
  type SetStateAction,
  Suspense,
  useRef,
  useState,
} from 'react';

import { useTransitionNavigate } from '@/shared/hooks/use-transition-navigate';

import { HomeAddRoomSheet, useAddRoomSheet } from './add-room';
import { Board, boardRange, BoardViewport, type BoardViewportHandle } from './board';
import { useDayChangeCount } from './day-change';
import { PhotoGroupSelect, useSelectingPhoto } from './group-select';
import type { BoardPhoto, HomeBoard, TodayMission } from './home-types';
import { HomeTopBar } from './HomeTopBar';
import { useIntro, willPlayIntro } from './intro';
import { photoDetailPath } from './photo-detail-path';
import { useSentShotLanding } from './sent-shot';
import { TodayWord, type TodayWordHandle } from './today-word';
import { useDepartingPhotos } from './use-departing-photos';
import { type HomeOverlayControl, useHomeOverlay } from './use-home-overlay';
import { useNotReadyToast } from './use-not-ready-toast';

/** 로컬 개발 서버에서만 불러옵니다. 위에서 정적으로 import하면 운영 번들에 개발용 패널이 실립니다. */
const DevPanel = import.meta.env.DEV
  ? lazy(() => import('./dev/DevPanel').then((module) => ({ default: module.DevPanel })))
  : null;

interface HomeHeaderProps {
  /** 판을 끄는 동안 단어 카드를 숨기는 손잡이 */
  ref: Ref<TodayWordHandle>;
  mission: TodayMission | null;
  hasNewNotification: boolean;
  /** 친구가 없으면 단어 카드를 접은 채로 시작합니다. 다만 인트로는 늘 카드가 3:4로 펼쳐지는 장면부터 보여야 해서, 인트로를 트는 진입이면 친구가 없어도 펼친 채 시작합니다. */
  hasNoFriends: boolean;
  /** 이번 진입에서 인트로를 트는지(`isEntry`)와 켜 둔 채 날짜가 바뀐 횟수(`dayChangeCount`). 날짜가 바뀌면 단어 카드를 펼친 채 다시 그려 인트로가 3:4 장면부터 돌게 합니다. */
  intro: Pick<ReturnType<typeof useHomeIntro>, 'isEntry' | 'dayChangeCount'>;
}

/** 홈 위쪽의 상단 막대와 오늘의 키워드 카드입니다. */
function HomeHeader({ ref, mission, hasNewNotification, hasNoFriends, intro }: HomeHeaderProps) {
  const { isEntry, dayChangeCount } = intro;

  return (
    <div className="absolute inset-x-0 top-0 z-10 flex flex-col gap-1.5 pt-[env(safe-area-inset-top)]">
      <HomeTopBar hasNewNotification={hasNewNotification} />
      <div className="px-4">
        <TodayWord
          ref={ref}
          key={`${hasNoFriends ? 'no-friends' : 'friends'}-${dayChangeCount}`}
          mission={mission}
          isInitiallyFolded={hasNoFriends && !isEntry && dayChangeCount === 0}
        />
      </div>
    </div>
  );
}

interface BoardAreaProps {
  /** 누른 사진을 키우는 손잡이 */
  ref: Ref<BoardViewportHandle>;
  /** 그릴 보드와, 보낸 사진이 이번에 내려앉는지. 내려앉을 때는 보던 자리가 아니라 처음 자리에서 시작합니다. */
  landing: ReturnType<typeof useSentShotLanding>;
  /** 끌거나 확대하기 시작하면 `true`로, 손을 떼면 `false`로 불립니다. */
  onPanningChange: (isPanning: boolean) => void;
  /** 열린 사진이든 가려진 사진이든 누르면 그 사진으로 불립니다. */
  onOpenPhoto: (photo: BoardPhoto) => void;
  /** 친구 초대 칸을 누르면 불립니다. */
  onInvite: () => void;
  /** 그룹을 고르는 동안 `true`. 보드를 누를 수 없고 반응 뿅이 멈춥니다. */
  isSelecting: boolean;
}

/** 끌고 확대하는 화면과 그 안의 프레임 보드. 이동 한계는 친구 사진 수를 따릅니다. */
function BoardArea({
  ref,
  landing,
  onPanningChange,
  onOpenPhoto,
  onInvite,
  isSelecting,
}: BoardAreaProps) {
  const navigate = useTransitionNavigate();
  const { landingCount, isLanding } = landing;
  const { board, departingIds } = useDepartingPhotos(landing.shownBoard);

  return (
    <BoardViewport
      ref={ref}
      isInert={isSelecting}
      canRestoreView={!isLanding}
      range={boardRange(board.friendPhotos.length)}
      onPanningChange={onPanningChange}
    >
      <Board
        board={board}
        departingIds={departingIds}
        shotCount={landingCount}
        onShoot={() => navigate('/camera')}
        onOpenPhoto={onOpenPhoto}
        onOpenLockedPhoto={onOpenPhoto}
        onInvite={onInvite}
        isReactionPaused={isSelecting}
      />
    </BoardViewport>
  );
}

/** 마운트될 때 한 번 하얗게 번쩍입니다. 찍을 때마다 번쩍이려면 호출부가 `key`를 바꿔야 합니다. */
function ShotFlash() {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 bg-white opacity-0 motion-safe:animate-shot-flash" />
  );
}

/** 개발 패널이 바꾼 보드. 서버에는 보내지 않습니다. */
function useDevBoard(board: HomeBoard) {
  const [devBoard, setDevBoard] = useState<HomeBoard | null>(null);
  const changeBoard: Dispatch<SetStateAction<HomeBoard>> = (action) =>
    setDevBoard((current) => (typeof action === 'function' ? action(current ?? board) : action));

  return { shownBoard: devBoard ?? board, changeBoard };
}

function HomeDevTools(props: ComponentProps<NonNullable<typeof DevPanel>>) {
  if (!DevPanel) return null;

  return (
    <Suspense fallback={null}>
      <DevPanel {...props} />
    </Suspense>
  );
}

/** 서버의 "키워드 봄" 기록. 가짜 보드처럼 기록이 없으면 넘기지 않습니다. */
interface KeywordSeen {
  /** 오늘 키워드 등장 인터랙션을 이미 봤는지. 처음 그릴 때 한 번만 읽습니다. */
  hasSeen: boolean;
  /** 인트로를 끝까지 틀었거나 보내고 돌아와 건너뛰었을 때 불립니다. */
  onSeen: () => void;
}

/** 홈 인트로. 오늘 키워드를 아직 안 본 진입, 개발 패널의 "처음부터", 켜 둔 채 날짜가 바뀔 때 돕니다. */
function useHomeIntro(
  mainRef: RefObject<HTMLElement | null>,
  missionDate: string | undefined,
  isLanding: boolean,
  keyword: KeywordSeen | undefined,
) {
  const [isEntry] = useState(() => willPlayIntro(isLanding, keyword?.hasSeen));
  const [replayCount, setReplayCount] = useState(0);
  const dayChangeCount = useDayChangeCount(missionDate);
  useIntro(mainRef, {
    isEntry,
    replayCount: replayCount + dayChangeCount,
    isSkipped: isLanding,
    onSeen: keyword?.onSeen,
  });

  return { isEntry, dayChangeCount, replayIntro: () => setReplayCount((count) => count + 1) };
}

/** 사진을 누르면 그 상세로 들어가는 함수를 돌려줍니다. 가짜 보드처럼 들어갈 상세가 없으면 준비 중이라고 알립니다. */
function useOpenPhoto(board: HomeBoard, { leave }: HomeOverlayControl) {
  const showNotReady = useNotReadyToast();

  return (photo: BoardPhoto) => {
    const path = photoDetailPath(board, photo);

    if (path) leave(path, 'rise');
    else showNotReady();
  };
}

interface HomeScreenProps {
  board: HomeBoard;
  mission: TodayMission | null;
  hasNewNotification: boolean;
  /** 넘기지 않으면 앱을 연 뒤 첫 진입에 인트로를 한 번 틉니다. */
  keyword?: KeywordSeen;
}

/**
 * @description 데이터를 받은 뒤의 홈 화면
 *
 * @remarks
 * 인트로가 처음 그릴 때 보드 칸을 찾아 움직이므로 데이터가 온 뒤에 마운트합니다. 사진 상세에 다녀오면 보던 자리와 배율에서 다시 시작하고, 사진을 보내고 돌아왔을 때만 내 칸이 내려앉는 처음 자리에서 시작합니다.
 * @internal
 * @name HomeScreen
 */
export function HomeScreen({ board, mission, hasNewNotification, keyword }: HomeScreenProps) {
  const { shownBoard, changeBoard } = useDevBoard(board);
  const [shotCount, setShotCount] = useState(0);
  const landing = useSentShotLanding(shownBoard, shotCount);
  const overlay = useHomeOverlay();
  const openPhoto = useOpenPhoto(shownBoard, overlay);
  const selecting = useSelectingPhoto(shownBoard, overlay, openPhoto);
  const addRoom = useAddRoomSheet(overlay);
  const mainRef = useRef<HTMLElement>(null);
  const wordRef = useRef<TodayWordHandle>(null);
  const boardRef = useRef<BoardViewportHandle>(null);
  const intro = useHomeIntro(mainRef, board.missionDate, landing.isLanding, keyword);

  return (
    <main ref={mainRef} className="relative h-full overflow-hidden bg-grey-50">
      <BoardArea
        ref={boardRef}
        isSelecting={selecting.photo !== undefined}
        landing={landing}
        onPanningChange={(isPanning) =>
          isPanning ? wordRef.current?.hide() : wordRef.current?.showFolded()
        }
        onOpenPhoto={selecting.press}
        onInvite={addRoom.open}
      />
      <HomeHeader
        ref={wordRef}
        mission={mission}
        hasNewNotification={hasNewNotification}
        hasNoFriends={shownBoard.friendCount === 0}
        intro={intro}
      />
      <PhotoGroupSelect
        photo={selecting.photo}
        boardRef={boardRef}
        wordRef={wordRef}
        onOpenPhoto={openPhoto}
        onLeave={overlay.leave}
        onClosed={selecting.stop}
      />
      {landing.landingCount > 0 ? <ShotFlash key={landing.landingCount} /> : null}
      <HomeAddRoomSheet addRoom={addRoom} />
      <HomeDevTools
        board={shownBoard}
        onChange={changeBoard}
        onShot={() => setShotCount((count) => count + 1)}
        onReplayIntro={intro.replayIntro}
      />
    </main>
  );
}
