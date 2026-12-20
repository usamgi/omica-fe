import type { ComponentType } from 'react';

import {
  CameraFillIcon,
  CameraLineIcon,
  CommunityTabIcon,
  GroupsFillIcon,
  GroupsLineIcon,
  HomeFillIcon,
  HomeLineIcon,
} from './TabIcons';

export type Tab = 'home' | 'camera' | 'groups' | 'community';

interface TabItem {
  tab: Tab;
  label: string;
  LineIcon: ComponentType;
  FillIcon: ComponentType;
}

const TABS: TabItem[] = [
  { tab: 'home', label: '홈', LineIcon: HomeLineIcon, FillIcon: HomeFillIcon },
  { tab: 'camera', label: '촬영하기', LineIcon: CameraLineIcon, FillIcon: CameraFillIcon },
  { tab: 'groups', label: '그룹', LineIcon: GroupsLineIcon, FillIcon: GroupsFillIcon },
  { tab: 'community', label: '커뮤니티', LineIcon: CommunityTabIcon, FillIcon: CommunityTabIcon },
];

interface TabBarProps {
  active: Tab;
  /** 탭을 누르면 그 탭으로 불립니다. 화면 이동은 호출부가 합니다. */
  onSelect: (tab: Tab) => void;
}

export function TabBar({ active, onSelect }: TabBarProps) {
  return (
    <nav className="flex h-18 items-center gap-1 rounded-full bg-white p-2 shadow-400">
      {TABS.map(({ tab, label, LineIcon, FillIcon }) => {
        const isActive = tab === active;

        return (
          <button
            key={tab}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onSelect(tab)}
            className={`flex h-14 min-w-0 flex-1 flex-col items-center rounded-full pt-1 text-grey-900 ${isActive ? 'bg-grey-50' : ''}`}
          >
            {isActive ? <FillIcon /> : <LineIcon />}
            <span className="text-label-tab whitespace-nowrap">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
