import { type CSSProperties, type ReactNode, useRef, useState } from 'react';

import type { BoardPhoto, HomeBoard } from '@/pages/home/home-types';
import { inGroup } from '@/pages/home/photo-detail-path';
import { ReactionLayer, type ReactionLayerHandle } from '@/pages/home/reaction';

import {
  BOARD_HEIGHT,
  BOARD_SLOTS,
  BOARD_WIDTH,
  boardRange,
  type BoardSlot,
  INVITE_SLOT,
  placeFriendPhotos,
} from './board-layout';
import { EmptyCard, FriendPhotoCard, InviteCard, MyPhotoCard, ShootCard } from './BoardCards';
import { BoardGrid } from './BoardGrid';

const BOARD_SIZE = { width: BOARD_WIDTH, height: BOARD_HEIGHT } as const;
const MY_SLOT = BOARD_SLOTS[0];
/** 앞의 사진이 빠져 한 칸씩 당겨질 때, 바깥 고리일수록 이만큼씩 늦어 안에서 바깥으로 물결치듯 움직입니다. */
const PUSH_DELAY_PER_RING_MS = 40;
/** 덮개가 걷히기 시작하는 시각과, 가운데에서 먼 칸일수록 더 늦어지는 정도입니다. 시작은 내 사진이 내려앉기 시작하는 180ms(`--animate-card-land`의 지연) 뒤 500ms라, 그 지연을 바꾸면 함께 바꿉니다. */
const REVEAL_START_MS = 680;
const REVEAL_SPREAD_MS = 1600;
const REVEAL_SPREAD_DISTANCE_PX = 650;

function revealDelay(slot: BoardSlot) {
  const distance = Math.hypot(slot.x - MY_SLOT.x, slot.y - MY_SLOT.y);

  return REVEAL_START_MS + (distance / REVEAL_SPREAD_DISTANCE_PX) * REVEAL_SPREAD_MS;
}

/** 새 고리의 칸은 이만큼 기다린 뒤, 오른쪽부터 왼쪽으로 각도(라디안)마다 이만큼씩 늦게 나타납니다. */
const RING_CELL_START_MS = 100;
const RING_CELL_SPREAD_MS = 45;
/** 새 고리의 칸이 가운데 쪽으로 이만큼 당겨진 자리에서 밀려 나옵니다. */
const RING_CELL_PULL_RATIO = 0.09;

/** 새로 열린 고리의 칸이 언제 어디서 밀려 나올지를 `ring-cell` 모션에 넘깁니다. */
function ringCellStyle(slot: BoardSlot) {
  const dx = slot.x - MY_SLOT.x;
  const dy = slot.y - MY_SLOT.y;

  return {
    '--ring-cell-from': `${-dx * RING_CELL_PULL_RATIO}px ${-dy * RING_CELL_PULL_RATIO}px`,
    animationDelay: `${RING_CELL_START_MS + Math.abs(Math.atan2(dy, dx)) * RING_CELL_SPREAD_MS}ms`,
  } as CSSProperties;
}

/** 새 고리가 열리기 전의 고리를 돌려줍니다. 이보다 바깥에 있는 것만 나타나는 모션을 틉니다. 처음 그릴 때와 고리가 줄 때는 지금 고리와 같거나 커서 모션이 없습니다. */
function useSettledRadius(radius: number) {
  const [shown, setShown] = useState({ radius, settled: radius });
  if (radius !== shown.radius) setShown({ radius, settled: shown.radius });

  return shown.settled;
}

interface EmptySlotsProps {
  radius: number;
  settledRadius: number;
  hasInvite: boolean;
}

/** 그리는 고리 안의 빈 칸들. 사진이 놓인 자리에도 깔려 있습니다. */
function EmptySlots({ radius, settledRadius, hasInvite }: EmptySlotsProps) {
  const slots = BOARD_SLOTS.slice(1).filter(
    (slot) => slot.ring <= radius && (!hasInvite || slot !== INVITE_SLOT),
  );

  return slots.map((slot) => {
    const isOpening = slot.ring > settledRadius;

    return (
      <FixedSlot key={slot.index} slot={slot}>
        <div
          className={isOpening ? 'motion-safe:animate-ring-cell' : ''}
          style={isOpening ? ringCellStyle(slot) : undefined}
        >
          <EmptyCard />
        </div>
      </FixedSlot>
    );
  });
}

interface FixedSlotProps {
  slot: BoardSlot;
  /** 인트로에서 튀어나오는 칸. 빈 칸은 바탕과 함께 나타나서 붙이지 않습니다. */
  isIntroCell?: boolean;
  children: ReactNode;
}

/** 인트로가 칸의 자리를 알 수 있게 내 칸에서 떨어진 거리를 붙입니다. */
function introCellAttributes(slot: BoardSlot) {
  return {
    'data-intro-cell': '',
    'data-dx': slot.x - MY_SLOT.x,
    'data-dy': slot.y - MY_SLOT.y,
  };
}

function FixedSlot({ slot, isIntroCell = false, children }: FixedSlotProps) {
  return (
    <div
      className="absolute"
      style={{ left: slot.x, top: slot.y }}
      {...(isIntroCell ? introCellAttributes(slot) : {})}
    >
      {children}
    </div>
  );
}

interface MySlotProps {
  myPhoto: BoardPhoto | null;
  /** 이 화면에서 찍은 횟수. 0이면 내 사진을 모션 없이 그립니다. */
  shotCount: number;
  onShoot: () => void;
  onOpenPhoto: (photo: BoardPhoto) => void;
}

function MySlot({ myPhoto, shotCount, onShoot, onOpenPhoto }: MySlotProps) {
  const shootMotion = myPhoto
    ? 'pointer-events-none scale-90 opacity-0 transition-[scale,opacity] duration-300 ease-[ease] motion-reduce:transition-none'
    : '';

  return (
    <FixedSlot slot={MY_SLOT} isIntroCell>
      <div className="relative h-50 w-37.5">
        {myPhoto ? (
          <MyPhotoCard
            key={shotCount}
            photo={myPhoto}
            onOpen={onOpenPhoto}
            isLanding={shotCount > 0}
          />
        ) : null}
        <div
          inert={myPhoto !== null}
          aria-hidden={myPhoto !== null}
          className={`absolute inset-0 ${shootMotion}`}
        >
          <ShootCard onShoot={onShoot} />
        </div>
      </div>
    </FixedSlot>
  );
}

interface InviteMotionProps {
  isShown: boolean;
  children: ReactNode;
}

/** 친구 초대 칸은 늘 그려 두어야 사라질 때도 모션이 보입니다. 숨은 동안은 누를 수 없습니다. 처음부터 보이던 칸은 튀어나오지 않아, 홈에 다시 들어올 때 혼자 움직이지 않습니다. */
function InviteMotion({ isShown, children }: InviteMotionProps) {
  const [hasBeenHidden, setHasBeenHidden] = useState(!isShown);
  if (!isShown && !hasBeenHidden) setHasBeenHidden(true);

  const pop = hasBeenHidden ? 'motion-safe:animate-invite-pop' : '';
  const motion = isShown
    ? `scale-100 opacity-100 ${pop}`
    : 'pointer-events-none scale-40 opacity-0 duration-260 ease-in';

  return (
    <div
      inert={!isShown}
      aria-hidden={!isShown}
      className={`transition-[scale,opacity] motion-reduce:transition-none ${motion}`}
    >
      {children}
    </div>
  );
}

function InviteSlot({ isShown, onInvite }: { isShown: boolean; onInvite: () => void }) {
  return (
    <FixedSlot slot={INVITE_SLOT} isIntroCell={isShown}>
      <InviteMotion isShown={isShown}>
        <InviteCard onInvite={onInvite} />
      </InviteMotion>
    </FixedSlot>
  );
}

interface PhotoSlotProps {
  slot: BoardSlot;
  /** 처음 그린 뒤에 새로 들어온 사진 */
  isNew: boolean;
  /** 친구가 지워 작아지며 사라지는 중인지. 그동안은 누를 수 없습니다. */
  isDeparting: boolean;
  children: ReactNode;
}

function PhotoSlot({ slot, isNew, isDeparting, children }: PhotoSlotProps) {
  const arriveMotion = isNew ? 'motion-safe:animate-card-arrive' : '';
  const style: CSSProperties = {
    transform: `translate(${slot.x}px, ${slot.y}px)`,
    transitionDelay: `${slot.ring * PUSH_DELAY_PER_RING_MS}ms`,
  };

  return (
    <div
      className="absolute top-0 left-0 transition-transform duration-550 ease-push motion-reduce:transition-none"
      style={style}
      inert={isDeparting}
    >
      <div
        className={isDeparting ? 'motion-safe:animate-card-leave' : arriveMotion}
        {...introCellAttributes(slot)}
      >
        {children}
      </div>
    </div>
  );
}

interface FriendPhotoSlotsProps {
  /** 친구 사진. `slots`와 같은 순서(먼저 올린 순)입니다. */
  photos: BoardPhoto[];
  slots: BoardSlot[];
  /** 처음 그릴 때 있던 사진 id. 그 뒤에 들어온 사진만 커지며 나타납니다. */
  initialIds: ReadonlySet<string>;
  departingIds: ReadonlySet<string>;
  onOpenPhoto: (photo: BoardPhoto) => void;
  onOpenLockedPhoto: (photo: BoardPhoto) => void;
}

/** 친구 사진 칸들. 사진 id로 그려서 앞의 사진이 빠지면 같은 카드가 새 자리로 미끄러집니다. */
function FriendPhotoSlots({
  photos,
  slots,
  initialIds,
  departingIds,
  onOpenPhoto,
  onOpenLockedPhoto,
}: FriendPhotoSlotsProps) {
  return slots.map((slot, index) => {
    const photo = photos[index];
    const isNew = !initialIds.has(photo.id);

    return (
      <PhotoSlot key={photo.id} slot={slot} isNew={isNew} isDeparting={departingIds.has(photo.id)}>
        <FriendPhotoCard
          photo={photo}
          onOpen={onOpenPhoto}
          onOpenLocked={onOpenLockedPhoto}
          revealDelayMs={revealDelay(slot)}
        />
      </PhotoSlot>
    );
  });
}

/**
 * @description 반응 층에 넘길 카드와 보이는 카드 수를 셀 사진 칸
 *
 * @remarks
 * 촬영 후(내 사진이 있으면)에는 내 칸도 뿅을 띄우고 셉니다. 반응 층이 맨 앞 카드로 새 친구 사진을 알아보므로, 친구 카드는 최근 순으로 되돌리고 내 칸은 맨 뒤에 둡니다. 사라지는 중인 사진에는 띄우지 않습니다.
 */
function reactionTargets(
  { myPhoto }: HomeBoard,
  friendCards: { photo: BoardPhoto; slot: BoardSlot }[],
  shotCount: number,
) {
  const friendSlots = friendCards.map(({ slot }) => slot);
  const newestFirst = [...friendCards].reverse();

  return {
    cards: myPhoto ? [...newestFirst, { photo: myPhoto, slot: MY_SLOT }] : newestFirst,
    photoSlots: myPhoto ? [MY_SLOT, ...friendSlots] : friendSlots,
    isAfterShot: shotCount > 0,
  };
}

/** 뿅이 떠 있는 카드를 누르면 뿅을 누른 것처럼 그 반응의 그룹으로 갑니다. */
function toPopGroup(photo: BoardPhoto, layer: ReactionLayerHandle | null) {
  const groupId = layer?.groupOf(photo.id);

  return groupId ? inGroup(photo, groupId) : photo;
}

interface BoardProps {
  board: HomeBoard;
  /** 친구가 지워 사라지는 중인 사진 id. 다 사라지면 호출부가 `board`에서 뺍니다. */
  departingIds: ReadonlySet<string>;
  /** 촬영하기 칸을 누르면 불립니다. */
  onShoot: () => void;
  /** 열린 사진을 누르면 그 사진으로 불립니다. */
  onOpenPhoto: (photo: BoardPhoto) => void;
  /** 가려진 친구 사진을 누르면 그 사진으로 불립니다. */
  onOpenLockedPhoto: (photo: BoardPhoto) => void;
  /** 친구 초대 칸을 누르면 불립니다. */
  onInvite: () => void;
  /** 그룹을 고르는 동안 `true`. 반응 뿅을 멈춥니다. */
  isReactionPaused: boolean;
  /** 이 화면에서 찍은 횟수. 늘 때마다 내 사진이 다시 내려앉고, 0이면 모션 없이 그립니다. */
  shotCount: number;
}

/**
 * @description 오늘의 키워드로 찍은 사진이 벌집 모양으로 모이는 프레임 보드
 *
 * @remarks
 * 친구 사진은 먼저 올린 순으로 가까운 고리부터 채워, 새 사진이 와도 있던 사진은 움직이지 않습니다. 친구 사진은 `isOpen`이 아니면 가려지고, 열리면 가운데에서 바깥 순서로 덮개가 걷힙니다. 친구 사진에 달린 반응은 그 위로 하나씩 뿅 떠오르고, 누르면 그 사진을 누른 것과 같습니다.
 * @internal
 * @name Board
 */
export function Board({
  board,
  departingIds,
  onShoot,
  onOpenPhoto,
  onOpenLockedPhoto,
  onInvite,
  isReactionPaused,
  shotCount,
}: BoardProps) {
  const reactionRef = useRef<ReactionLayerHandle>(null);
  const open = (photo: BoardPhoto) =>
    photo.isOpen ? onOpenPhoto(photo) : onOpenLockedPhoto(photo);
  const openCard = (photo: BoardPhoto) => open(toPopGroup(photo, reactionRef.current));
  const { friendSlots, hasInvite } = placeFriendPhotos(board.friendPhotos.length);
  const photos = board.friendPhotos.slice(0, friendSlots.length).reverse();
  const cards = photos.map((photo, index) => ({ photo, slot: friendSlots[index] }));
  const stayingCards = cards.filter(({ photo }) => !departingIds.has(photo.id));
  const [initialIds] = useState(() => new Set(board.friendPhotos.map(({ id }) => id)));
  const { radius } = boardRange(board.friendPhotos.length);
  const settledRadius = useSettledRadius(radius);

  return (
    <div className="relative" style={BOARD_SIZE}>
      <BoardGrid radius={radius} settledRadius={settledRadius} />
      <EmptySlots radius={radius} settledRadius={settledRadius} hasInvite={hasInvite} />
      <InviteSlot isShown={hasInvite} onInvite={onInvite} />
      <FriendPhotoSlots
        photos={photos}
        slots={friendSlots}
        initialIds={initialIds}
        departingIds={departingIds}
        onOpenPhoto={openCard}
        onOpenLockedPhoto={openCard}
      />
      <MySlot
        myPhoto={board.myPhoto}
        shotCount={shotCount}
        onShoot={onShoot}
        onOpenPhoto={openCard}
      />
      <ReactionLayer
        ref={reactionRef}
        isPaused={isReactionPaused}
        {...reactionTargets(board, stayingCards, shotCount)}
        onOpen={open}
      />
    </div>
  );
}
