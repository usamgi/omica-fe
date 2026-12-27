import {
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  useEffect,
  useEffectEvent,
  useState,
} from 'react';

import { arrivalMessage } from '@/pages/home/arrival-message';
import { addArrival } from '@/pages/home/board/add-arrival';
import { sharedGroupsMessage } from '@/pages/home/shared-groups-message';
import type { HomeBoard } from '@/pages/home/home-types';
import { MOCK_BOARDS } from '@/pages/home/mock/board';
import { MOCK_MISSION } from '@/pages/home/mock/home';
import { useToast } from '@/shared/ui/toast';

/** 자동 도착을 켜면 새 사진이 오는 간격 */
const AUTO_ARRIVAL_MS = 3200;
const FRIEND_POOL = MOCK_BOARDS.after.friendPhotos;
/** 처음 판에 없는 친구. 새 사진 도착을 확인하려고 기존 사진을 다른 이름으로 다시 씁니다. */
const LATE_FRIENDS = ['하람', '은호', '서진', '민서', '도현', '지안'] as const;
/** 새 사진을 올릴 수 있는 친구. 같은 친구는 하루 한 장이라 판에 없는 친구만 올 수 있습니다. */
const ARRIVAL_POOL = [
  ...FRIEND_POOL,
  ...LATE_FRIENDS.map((authorName, index) => ({
    ...FRIEND_POOL[index],
    id: `late-${index}`,
    authorName,
  })),
];
const TODAY_COUNTS = [1, 2, 3, 4] as const;
/** 촬영 직후 "…에 올렸어요" 알림이 뜨는 시각. 정책 값입니다. */
const SHARED_NOTICE_DELAY_MS = 900;
const ALL_GROUPS = ['대학 동기방', '회사 동기', '가족', '동아리'] as const;
/** 일부 공유에서 열리지 않을 친구 사진. 세 장 중 한 장꼴입니다. */
const LOCKED_EVERY = 3;

function shoot(board: HomeBoard, isPartial: boolean): HomeBoard {
  return {
    ...board,
    myPhoto: MOCK_BOARDS.after.myPhoto,
    friendPhotos: board.friendPhotos.map((photo, index) => ({
      ...photo,
      isOpen: !isPartial || index % LOCKED_EVERY !== 0,
    })),
  };
}

/** 지울 사진의 순서. 셋째로 올린 사진을 지워야 앞의 둘은 그대로고 뒤의 사진만 당겨지는 것이 보입니다. */
const DELETED_ORDER = 3;

function deleteFriendPhoto(board: HomeBoard): HomeBoard {
  const { friendPhotos } = board;
  const deleted = friendPhotos.at(-DELETED_ORDER) ?? friendPhotos.at(-1);

  return { ...board, friendPhotos: friendPhotos.filter((photo) => photo !== deleted) };
}

interface DevButtonProps {
  onClick: () => void;
  children: ReactNode;
}

function DevButton({ onClick, children }: DevButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cursor-pointer rounded-full bg-grey-100 px-3 py-1.5 text-caption-m-semibold text-grey-900"
    >
      {children}
    </button>
  );
}

function afterWithFriends(count: number): HomeBoard {
  const friendPhotos = FRIEND_POOL.slice(FRIEND_POOL.length - count);

  return { ...MOCK_BOARDS.after, friendPhotos, friendCount: friendPhotos.length };
}

interface DevPanelProps {
  board: HomeBoard;
  onChange: Dispatch<SetStateAction<HomeBoard>>;
  /** 촬영하기 버튼에서만 불립니다. 다른 버튼은 상태만 바꾸고 찍는 연출을 틀지 않습니다. */
  onShot: () => void;
  onReplayIntro: () => void;
}

function useDevArrival({
  board,
  onChange,
  onShot,
}: Pick<DevPanelProps, 'board' | 'onChange' | 'onShot'>) {
  const [isAutoArrival, setIsAutoArrival] = useState(false);
  const showToast = useToast();

  const arrive = () => {
    const onBoard = new Set(board.friendPhotos.map(({ authorName }) => authorName));
    const source = ARRIVAL_POOL.find(({ authorName }) => !onBoard.has(authorName));
    if (!source) {
      showToast('오늘 하늘을 올릴 친구가 더 없어요', { hasCheck: false });
      return;
    }

    const photo = { ...source, id: `arrival-${Date.now()}`, isOpen: board.myPhoto !== null };

    onChange((current) => addArrival(current, photo));
    showToast(arrivalMessage(photo.authorName, MOCK_MISSION.word, board.myPhoto === null), {
      hasCheck: false,
    });
  };
  const onAutoTick = useEffectEvent(arrive);

  useEffect(() => {
    if (!isAutoArrival) return;

    const timer = setInterval(onAutoTick, AUTO_ARRIVAL_MS);
    return () => clearInterval(timer);
  }, [isAutoArrival]);

  const shootNow = (isPartial: boolean) => {
    onChange((current) => shoot(current, isPartial));
    onShot();
    const groups = isPartial ? ALL_GROUPS.slice(0, 1) : ALL_GROUPS;
    setTimeout(() => showToast(sharedGroupsMessage(groups)), SHARED_NOTICE_DELAY_MS);
  };

  return {
    arrive,
    shootNow,
    isAutoArrival,
    toggleAutoArrival: () => setIsAutoArrival((isAuto) => !isAuto),
  };
}

/**
 * @description 모션을 눈으로 확인하려고 상태를 바꾸는 개발용 패널
 *
 * @remarks
 * 로컬 개발 서버에서만 보입니다. `HomePage`가 `import.meta.env.DEV`일 때만 불러오므로 운영 빌드에는 빠집니다.
 * @internal
 */
export function DevPanel({ board, onChange, onShot, onReplayIntro }: DevPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { arrive, shootNow, isAutoArrival, toggleAutoArrival } = useDevArrival({
    board,
    onChange,
    onShot,
  });

  return (
    <div className="absolute right-4 bottom-32 z-20 flex flex-col items-end gap-2">
      {isOpen ? (
        <div className="flex w-64 flex-wrap gap-1.5 rounded-2xl bg-white/80 p-3 shadow-500 backdrop-blur-200">
          <DevButton onClick={() => onChange(MOCK_BOARDS.before)}>처음부터(촬영 전)</DevButton>
          <DevButton onClick={arrive}>친구 사진 업로드</DevButton>
          <DevButton onClick={() => onChange(deleteFriendPhoto)}>친구 사진 삭제</DevButton>
          <DevButton onClick={toggleAutoArrival}>
            {isAutoArrival ? '자동 도착 끄기' : '자동 도착 켜기'}
          </DevButton>
          <DevButton onClick={() => shootNow(false)}>촬영하기(전체 공유)</DevButton>
          <DevButton onClick={() => shootNow(true)}>촬영하기(일부 공유)</DevButton>
          <DevButton onClick={() => onChange(MOCK_BOARDS.empty)}>방 없음</DevButton>
          <DevButton onClick={onReplayIntro}>인트로 다시 보기</DevButton>
          {TODAY_COUNTS.map((count) => (
            <DevButton key={count} onClick={() => onChange(afterWithFriends(count - 1))}>
              오늘 {count}명
            </DevButton>
          ))}
          <DevButton onClick={() => onChange(afterWithFriends(FRIEND_POOL.length))}>전체</DevButton>
        </div>
      ) : null}
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="cursor-pointer rounded-full bg-grey-900/60 px-3 py-1.5 text-caption-m-semibold text-white backdrop-blur-200"
      >
        DEV
      </button>
    </div>
  );
}
