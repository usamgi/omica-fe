import type { BoardPhoto, HomeBoard } from '@/pages/home/home-types';

import {
  BOARD_HEIGHT,
  BOARD_SLOTS,
  BOARD_WIDTH,
  INVITE_SLOT,
  placeFriendPhotos,
} from './board-layout';
import { EmptyCard, HiddenCard, InviteCard, RevealedCard, ShootCard } from './BoardCards';
import { BoardGrid } from './BoardGrid';

const BOARD_SIZE = { width: BOARD_WIDTH, height: BOARD_HEIGHT } as const;

interface BoardProps {
  board: HomeBoard;
  /** 촬영하기 칸을 누르면 불립니다. */
  onShoot: () => void;
  /** 열린 사진을 누르면 그 사진으로 불립니다. */
  onOpenPhoto: (photo: BoardPhoto) => void;
  /** 내가 찍기 전에 가려진 친구 사진을 누르면 불립니다. */
  onOpenHiddenPhoto: () => void;
  /** 친구 초대 칸을 누르면 불립니다. */
  onInvite: () => void;
}

/**
 * @description 오늘의 단어로 찍은 사진이 벌집 모양으로 모이는 프레임 보드
 *
 * @remarks
 * 내 칸이 가운데이고 친구 사진은 최근 순으로 가까운 고리부터 채웁니다. 내가 오늘 찍기 전에는 친구 사진이 가려집니다.
 * @internal
 * @name Board
 */
export function Board({ board, onShoot, onOpenPhoto, onOpenHiddenPhoto, onInvite }: BoardProps) {
  const { friendSlots, hasInvite } = placeFriendPhotos(board.friendPhotos.length);
  const isRevealed = board.myPhoto !== null;
  const cardAt = new Map(friendSlots.map((slot, index) => [slot.index, board.friendPhotos[index]]));

  const renderCard = (slotIndex: number) => {
    if (slotIndex === 0) {
      return board.myPhoto ? (
        <RevealedCard photo={board.myPhoto} onOpen={onOpenPhoto} isMine />
      ) : (
        <ShootCard onShoot={onShoot} />
      );
    }
    if (hasInvite && slotIndex === INVITE_SLOT.index) return <InviteCard onInvite={onInvite} />;

    const photo = cardAt.get(slotIndex);
    if (!photo) return <EmptyCard />;

    return isRevealed ? (
      <RevealedCard photo={photo} onOpen={onOpenPhoto} />
    ) : (
      <HiddenCard photo={photo} onOpen={onOpenHiddenPhoto} />
    );
  };

  return (
    <div className="relative" style={BOARD_SIZE}>
      <BoardGrid />
      {BOARD_SLOTS.map(({ index, x, y }) => (
        <div key={index} className="absolute" style={{ left: x, top: y }}>
          {renderCard(index)}
        </div>
      ))}
    </div>
  );
}
