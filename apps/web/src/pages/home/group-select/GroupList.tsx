import { useEffect, useRef } from 'react';

import type { PhotoGroup } from '@/pages/home/home-types';
import { isMotionReduced } from '@/pages/home/is-motion-reduced';

import { GroupOption, GroupOptionPlaceholder } from './GroupOption';

/** 카드가 이만큼 있으면 옆에 더 있다는 것을 알리려고 카드 줄을 밀었다 돌려놓습니다. */
const NUDGE_MIN_CARDS = 3;
/** 선택창이 다 커진 뒤에 밀어야 눈에 띕니다. */
const NUDGE = { distancePx: 72, durationMs: 1000, delayMs: 500 } as const;

function nudge(list: HTMLElement) {
  if (typeof list.animate !== 'function' || isMotionReduced()) return;

  for (const card of list.children) {
    card.animate(
      [
        { transform: 'none' },
        { transform: `translateX(-${NUDGE.distancePx}px)`, offset: 0.45 },
        { transform: 'none' },
      ],
      { duration: NUDGE.durationMs, delay: NUDGE.delayMs, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
    );
  }
}

interface GroupListProps {
  /** 읽는 중이면 `undefined`이고 빈 칸을 그립니다. */
  groups: PhotoGroup[] | undefined;
  placeholderCount: number;
  /** 선택창이 열렸는지. 열리고 그룹도 온 뒤에 카드 줄을 한 번 밉니다. */
  isShown: boolean;
  onSelect: (groupId: string) => void;
}

/** 옆으로 넘기는 그룹 카드 줄 */
export function GroupList({ groups, placeholderCount, isShown, onSelect }: GroupListProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const shouldNudge = isShown && (groups?.length ?? 0) >= NUDGE_MIN_CARDS;

  useEffect(() => {
    if (shouldNudge && listRef.current) nudge(listRef.current);
  }, [shouldNudge]);

  return (
    <div
      ref={listRef}
      className="absolute inset-x-0 top-13.5 flex [scrollbar-width:none] gap-2.5 overflow-x-auto overscroll-x-contain px-5 [&::-webkit-scrollbar]:hidden"
    >
      {groups
        ? groups.map((group) => (
            <GroupOption key={group.id} group={group} onSelect={() => onSelect(group.id)} />
          ))
        : Array.from({ length: placeholderCount }, (_, index) => (
            <GroupOptionPlaceholder key={index} />
          ))}
    </div>
  );
}
