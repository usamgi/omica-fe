import { CheckCircleIcon } from '@/pages/camera/icons/CheckCircleIcon';

import type { ShareGroup } from './group-order';

interface GroupCardProps {
  group: ShareGroup;
  isSelected: boolean;
  /**
   * @description 오늘 이미 올려서 풀 수 없는 그룹인지
   * @default false
   */
  isUploaded?: boolean;
  /** 카드 아무 곳이나 누르면 불립니다. */
  onToggle: (groupId: string) => void;
}

/**
 * @description 공유할 그룹 카드 한 장. 카드 전체가 선택과 해제를 바꾸는 버튼입니다.
 *
 * @remarks
 * 그룹 이미지는 정해지지 않아 빈 원으로 둡니다.
 * @internal
 */
export function GroupCard({ group, isSelected, isUploaded = false, onToggle }: GroupCardProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      disabled={isUploaded}
      onClick={() => onToggle(group.id)}
      className={`flex h-22.5 w-full cursor-pointer items-center gap-4 rounded-2xl bg-white p-4 text-left ring-inset disabled:cursor-default ${isSelected ? 'shadow-300 ring-[1.2px] ring-salmon-400' : 'ring-1 ring-grey-100'}`}
    >
      <span className="flex min-w-0 flex-1 items-center gap-3">
        <span
          aria-hidden
          className="size-12 shrink-0 rounded-full border-[0.6px] border-salmon-300 bg-salmon-200"
        />
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="truncate text-title-nav text-grey-900">{group.name}</span>
          <span className="text-body-s-medium text-grey-600 opacity-50">
            {isUploaded ? '이미 올렸어요' : `${group.todayCount}명 올림`}
          </span>
        </span>
      </span>
      <span className="flex size-10 shrink-0 items-center justify-center p-0.75">
        <CheckCircleIcon
          className={`size-full ${isSelected ? 'text-salmon-600' : 'text-grey-300'}`}
        />
      </span>
    </button>
  );
}
