import type { ComponentProps } from 'react';

import { CommunityIcon, GroupsIcon } from '@/shared/icons';

import { playPressPop } from './fold-motion';

const SIZE = {
  wide: { root: 'h-11', pill: 'h-9 w-27 gap-2' },
  compact: { root: 'h-10', pill: 'h-8 w-11' },
} as const;

/** 버튼은 모서리 없이 틀을 반씩 채웁니다. 둥근 버튼이면 두 알약 사이 틈과 틀 여백이 눌리지 않습니다. */
const BUTTON = 'flex shrink-0 cursor-pointer p-1';

const PILL = 'flex items-center justify-center rounded-full text-label-m-semibold';

interface BoardModeSwitchProps extends Omit<ComponentProps<'div'>, 'children'> {
  /**
   * @description 단어 카드를 접었을 때의 작은 모양. 글자는 화면에서 숨기고 버튼 이름으로만 남깁니다.
   * @default false
   */
  isCompact?: boolean;
  /** "커뮤니티"를 누르면 불립니다. 커뮤니티 판이 아직 없어 선택은 "내 그룹"에 머뭅니다. */
  onCommunity: () => void;
}

/**
 * @description 홈 판을 내 그룹과 커뮤니티 중에서 고르는 버튼
 *
 * @remarks
 * 지금은 늘 "내 그룹"이 눌려 있습니다. 판을 덮으므로 `data-board-cover`를 붙여 반응 뿅이 피하게 합니다.
 * @internal
 * @name BoardModeSwitch
 * @role group
 */
export function BoardModeSwitch({
  isCompact = false,
  onCommunity,
  className = '',
  ...restProps
}: BoardModeSwitchProps) {
  const size = isCompact ? SIZE.compact : SIZE.wide;
  const labelClass = isCompact ? 'sr-only' : '';

  return (
    <div
      role="group"
      aria-label="판 고르기"
      data-board-cover
      className={`flex rounded-full bg-grey-100 ${size.root} ${className}`}
      {...restProps}
    >
      <button type="button" aria-pressed className={BUTTON}>
        <span className={`${PILL} ${size.pill} bg-white text-grey-900`}>
          <GroupsIcon className="size-4" />
          <span className={labelClass}>내 그룹</span>
        </span>
      </button>
      <button
        type="button"
        aria-pressed={false}
        onClick={(event) => {
          playPressPop(event.currentTarget.querySelector('svg'));
          onCommunity();
        }}
        className={BUTTON}
      >
        <span className={`${PILL} ${size.pill} text-grey-600`}>
          <CommunityIcon className="size-4.5 text-grey-900" />
          <span className={labelClass}>커뮤니티</span>
        </span>
      </button>
    </div>
  );
}
