import type { ComponentType } from 'react';

import { LockIcon, LockOpenIcon } from '@/shared/icons';
import type { IconProps } from '@/shared/icons/types';

import type { GroupFilter } from './group-list';

interface GroupFilterChipsProps {
  selected: GroupFilter;
  counts: Record<GroupFilter, number>;
  onSelect: (filter: GroupFilter) => void;
}

const FILTERS: { value: GroupFilter; label: string; Icon?: ComponentType<IconProps> }[] = [
  { value: 'all', label: '전체' },
  { value: 'open', label: '열림', Icon: LockOpenIcon },
  { value: 'locked', label: '잠김', Icon: LockIcon },
];

/** 그룹 리스트 위의 전체, 열림, 잠김 필터. 하나만 고를 수 있습니다. */
export function GroupFilterChips({ selected, counts, onSelect }: GroupFilterChipsProps) {
  return (
    <div role="group" aria-label="그룹 필터" className="flex gap-2 px-4">
      {FILTERS.map(({ value, label, Icon }) => {
        const isSelected = value === selected;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(value)}
            className={`flex h-10 items-center gap-0.5 rounded-full border px-4 text-label-m-semibold ${isSelected ? 'border-salmon-600 bg-salmon-600 text-white' : 'border-grey-200 bg-white text-grey-400'}`}
          >
            {Icon ? <Icon className="size-6" /> : null}
            {label} {counts[value]}
          </button>
        );
      })}
    </div>
  );
}
