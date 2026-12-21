import { Link } from 'react-router';

import { ChevronRightIcon, StarIcon } from '@/shared/icons';

import { describeToday, type GroupSummary } from './group-list';
import { MemberSlot } from './MemberSlot';

interface GroupCardProps {
  group: GroupSummary;
}

/**
 * @description 그룹 리스트의 카드 한 장. 누르면 그룹 상세로 갑니다.
 *
 * @remarks 멤버 칸이 카드보다 넓으면 카드 끝에 걸쳐 보이고, 그 줄을 좌우로 밀어 나머지를 봅니다.
 * 카드는 위아래 여백만 두고 좌우 여백은 제목 줄과 멤버 줄이 각자 가져, 멤버 줄이 카드 양 끝까지 닿아 칸이 테두리에서 잘려 보입니다.
 * @name GroupCard
 */
export function GroupCard({ group }: GroupCardProps) {
  return (
    <Link
      to={`/groups/${group.id}`}
      className="flex flex-col gap-3.5 overflow-hidden rounded-3xl border border-grey-100 bg-white py-4.5"
    >
      <div className="flex items-center gap-2 px-4.5">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="flex items-center gap-1">
            <span className="truncate text-title-month text-grey-900">{group.name}</span>
            {group.isFavorite ? (
              <StarIcon title="즐겨찾기" className="size-6 shrink-0 text-orange-500" />
            ) : null}
          </p>
          <p
            className={`text-caption-s-medium ${group.isOpen ? 'text-salmon-600' : 'text-grey-500'}`}
          >
            {describeToday(group)}
          </p>
        </div>
        <ChevronRightIcon className="size-6 shrink-0 text-grey-1000" />
      </div>
      {/* 안에 누를 것이 없는 스크롤 줄을 Chromium이 Tab으로 멈추게 하므로 포커스 순서에서 뺀다 */}
      <div
        aria-hidden
        tabIndex={-1}
        className="flex [scrollbar-width:none] gap-1 overflow-x-auto overscroll-x-contain px-4.5"
      >
        {group.members.map((member) => (
          <MemberSlot key={member.id} member={member} isLocked={!group.isOpen} />
        ))}
      </div>
    </Link>
  );
}
