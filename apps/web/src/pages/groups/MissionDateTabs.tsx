import type { RoomMissionResponse } from '@/services/rooms/rooms-types';

import { describeTab } from './mission-day';

interface MissionDateTabsProps {
  missions: RoomMissionResponse[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}

/** 그룹 상세 위의 날짜별 단어 탭. 오늘이 맨 앞이고 좌우로 넘깁니다. */
export function MissionDateTabs({ missions, selectedIndex, onSelect }: MissionDateTabsProps) {
  return (
    <div
      role="group"
      aria-label="미션 날짜"
      className="flex [scrollbar-width:none] gap-2 overflow-x-auto px-4"
    >
      {missions.map((mission, index) => {
        const isSelected = index === selectedIndex;
        return (
          <button
            key={mission.missionDate}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(index)}
            className={`flex h-14 min-w-22 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 ${isSelected ? 'border-[1.5px] border-salmon-600 bg-salmon-100 text-salmon-600' : 'border border-grey-200 bg-white text-grey-1000'}`}
          >
            <span className="text-body-m-semibold whitespace-nowrap">{mission.word}</span>
            <span
              className={`text-caption-s-medium whitespace-nowrap ${isSelected ? '' : 'text-grey-400'}`}
            >
              {describeTab(mission)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
