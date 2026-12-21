import type { ComponentType } from 'react';

import {
  CameraFillIcon,
  CameraLineIcon,
  GroupsFillIcon,
  GroupsLineIcon,
  HomeFillIcon,
  HomeLineIcon,
} from './TabIcons';

export type Tab = 'home' | 'camera' | 'groups';

interface TabItem {
  tab: Tab;
  label: string;
  LineIcon: ComponentType;
  FillIcon: ComponentType;
}

const TABS: TabItem[] = [
  { tab: 'home', label: '홈', LineIcon: HomeLineIcon, FillIcon: HomeFillIcon },
  { tab: 'camera', label: '카메라', LineIcon: CameraLineIcon, FillIcon: CameraFillIcon },
  { tab: 'groups', label: '그룹', LineIcon: GroupsLineIcon, FillIcon: GroupsFillIcon },
];

interface TabBarProps {
  active: Tab;
  /** 탭을 누르면 그 탭으로 불립니다. 화면 이동은 호출부가 합니다. */
  onSelect: (tab: Tab) => void;
}

export function TabBar({ active, onSelect }: TabBarProps) {
  return (
    <nav className="flex h-20 items-center justify-center gap-1 rounded-full bg-white p-1 shadow-400">
      {TABS.map(({ tab, label, LineIcon, FillIcon }) => {
        const isActive = tab === active;

        return (
          <button
            key={tab}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onSelect(tab)}
            className={`flex w-28.75 flex-col items-center rounded-full px-5 py-3 text-grey-900 ${isActive ? 'bg-grey-50' : ''}`}
          >
            {isActive ? <FillIcon /> : <LineIcon />}
            <span className="text-[13px] leading-3.5 font-medium tracking-[-0.02em]">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
