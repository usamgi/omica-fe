import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { useGroupCreateStore } from '@/pages/group-create/group-create-store';
import { QueryFallback } from '@/shared/ui/query-fallback';
import { roomsQueries } from '@/services/rooms/queries';
import { useRoomRealtime } from '@/services/rooms/use-room-realtime';
import { PlusIcon } from '@/shared/icons';

import { GroupCard } from './GroupCard';
import { GroupFilterChips } from './GroupFilterChips';
import {
  countGroups,
  filterGroups,
  type GroupFilter,
  sortGroups,
  toGroupSummary,
} from './group-list';

/**
 * @description 탭바의 그룹 화면. 내가 속한 그룹을 카드로 늘어놓고 열림과 잠김으로 거릅니다.
 *
 * @remarks 내 그룹 목록(`GET /api/v1/rooms`)을 즐겨찾기를 맨 위에 두고, 그 안팎은 서버가 준 순서대로 보여 줍니다. 친구가 사진을 올리거나 지우면 실시간으로 다시 읽습니다. 탭 루트 화면이라 뒤로 가기가 없고, 아래는 탭바에 가리지 않게 비워 둡니다.
 * @name GroupListPage
 */
export function GroupListPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<GroupFilter>('all');
  const rooms = useQuery(roomsQueries.list());
  const clearGroupInputs = useGroupCreateStore((state) => state.clearInputs);
  useRoomRealtime();
  const groups = sortGroups((rooms.data ?? []).map(toGroupSummary));

  const createGroup = () => {
    clearGroupInputs();
    void navigate('/groups/new');
  };

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(7.5rem+env(safe-area-inset-bottom))]">
      <div className="flex flex-col gap-2">
        <header className="flex h-14 items-center justify-between px-5">
          <h1 className="text-heading-h1 text-grey-900">그룹</h1>
          <button
            type="button"
            aria-label="그룹 만들기"
            onClick={createGroup}
            className="flex size-11 items-center justify-center rounded-full bg-grey-50 text-grey-1000"
          >
            <PlusIcon />
          </button>
        </header>
        <GroupFilterChips selected={filter} counts={countGroups(groups)} onSelect={setFilter} />
      </div>
      {rooms.data ? (
        <ul className="flex flex-col gap-4 px-4">
          {filterGroups(groups, filter).map((group) => (
            <li key={group.id}>
              <GroupCard group={group} />
            </li>
          ))}
        </ul>
      ) : (
        <QueryFallback
          subject="그룹"
          isPending={rooms.isPending}
          error={rooms.error}
          onRetry={() => void rooms.refetch()}
        />
      )}
    </main>
  );
}
