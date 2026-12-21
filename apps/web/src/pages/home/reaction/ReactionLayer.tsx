import { useRef } from 'react';

import type { BoardPhoto } from '@/pages/home/home-types';

import type { LoopCard, SlotPoint } from './reaction-loop';
import { ReactionPop } from './ReactionPop';
import { useReactionLoop } from './use-reaction-loop';

/** 뿅을 띄울 카드. 프레임 보드 위 자리와 사진 */
export interface ReactionCard {
  photo: BoardPhoto;
  slot: SlotPoint;
}

interface ReactionLayerProps {
  /** 뿅을 띄울 카드. 친구 카드는 최근 순이라 맨 앞이 새 사진이고, 촬영 후의 내 카드는 맨 뒤에 둡니다. */
  cards: readonly ReactionCard[];
  /** 보이는 카드 수를 셀 때 쓰는 모든 사진 칸. 내 사진이 있으면 내 칸도 넣습니다. */
  photoSlots: readonly SlotPoint[];
  /** 처음 그릴 때 이미 내 사진을 막 올린 뒤이면 `true`. 그러면 2.8초 뒤 시작합니다. */
  isAfterShot: boolean;
  /** 뿅을 누르면 그 반응이 달린 사진으로 불립니다. 사진의 `groupId`는 반응이 달린 그룹으로 바뀌어 옵니다. */
  onOpen: (photo: BoardPhoto) => void;
}

function toLoopCard({ photo, slot }: ReactionCard): LoopCard {
  return { id: photo.id, slot, reactions: photo.reactions ?? [] };
}

/**
 * @description 사진에 달린 이모지와 한마디를 프레임 보드 위로 하나씩 띄우는 층
 *
 * @remarks
 * 프레임 보드 안에 프레임 보드와 같은 크기로 깔아야 합니다. 그래야 끌고 확대할 때 뿅이 카드와 함께 움직입니다. 층 자체는 누름을 받지 않고 뿅만 받습니다.
 * @internal
 * @name ReactionLayer
 */
export function ReactionLayer({ cards, photoSlots, isAfterShot, onOpen }: ReactionLayerProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const loopCards = cards.map(toLoopCard);
  const pops = useReactionLoop({ layerRef, cards: loopCards, photoSlots, isAfterShot });
  const photoById = new Map(cards.map(({ photo }) => [photo.id, photo]));

  return (
    <div ref={layerRef} className="pointer-events-none absolute inset-0 z-20">
      {pops.map((pop) => {
        const photo = photoById.get(pop.cardId);

        return (
          <ReactionPop
            key={pop.key}
            pop={pop}
            onOpen={() => (photo ? onOpen({ ...photo, groupId: pop.reaction.groupId }) : undefined)}
          />
        );
      })}
    </div>
  );
}
