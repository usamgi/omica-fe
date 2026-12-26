import { CheckIcon } from '@/shared/icons';

import type { ShareGroup } from './group-order';

/** 이모지는 글자 크기가 곧 그림 크기라 타이포 토큰이 없습니다. */
const EMOJI = 'flex size-10 shrink-0 items-center justify-center text-[2.5rem] leading-none';

function CheckMark({ isSelected }: { isSelected: boolean }) {
  return (
    <span
      className={`flex size-6 shrink-0 items-center justify-center rounded-full ${isSelected ? 'bg-salmon-600 text-white' : 'border border-grey-400 text-grey-400'}`}
    >
      <CheckIcon className="size-4" />
    </span>
  );
}

interface GroupCardProps {
  group: ShareGroup;
  isSelected: boolean;
  /** 카드 아무 곳이나 누르면 불립니다. 이미 보낸 그룹이면 불리지 않습니다. */
  onToggle: (groupId: string) => void;
}

/**
 * @description 공유할 그룹 한 줄. 줄 전체가 선택과 해제를 바꾸는 버튼이고, 오늘 이미 보낸 그룹은 눌리지 않습니다.
 * @internal
 */
export function GroupCard({ group, isSelected, onToggle }: GroupCardProps) {
  const { id, name, emoji, isSent } = group;

  return (
    <button
      type="button"
      aria-pressed={isSent ? undefined : isSelected}
      disabled={isSent}
      onClick={() => onToggle(id)}
      className={`flex w-full cursor-pointer items-center gap-3 rounded-3xl border bg-white p-4 text-left disabled:cursor-default ${isSent ? 'border-grey-opacity-100 text-grey-600 opacity-50' : 'border-grey-100 text-grey-900'}`}
    >
      <span aria-hidden className={`${EMOJI} ${isSent ? 'opacity-40' : ''}`}>
        {emoji}
      </span>
      <span className="min-w-0 flex-1 truncate text-body-l-semibold">{name}</span>
      {isSent ? (
        <span className="shrink-0 text-body-s-medium">이미 보냈어요</span>
      ) : (
        <CheckMark isSelected={isSelected} />
      )}
    </button>
  );
}
