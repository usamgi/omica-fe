import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';

import { roomsQueries } from '@/services/rooms/queries';
import { startScreenTransition } from '@/shared/hooks/use-transition-navigate';
import { TopBar } from '@/shared/ui/top-bar';

import { RoomFallback } from './RoomFallback';
import { meFirst } from './room-members';

/**
 * @description 그룹 멤버 화면 (ROM-05)
 *
 * @remarks 그룹 내 설정의 "그룹 멤버"로 들어옵니다. 그룹 멤버(`GET /rooms/{roomId}/members`)를 나를 맨 앞에 두고 보여 주고, 프로필 사진이 없으면 닉네임 첫 글자를 그립니다.
 * @internal
 * @name GroupMembersPage
 */
export function GroupMembersPage() {
  const navigate = useNavigate();
  const { groupId = '' } = useParams();
  const members = useQuery(roomsQueries.members(groupId));
  const goBack = () => startScreenTransition('back', () => void navigate(-1));

  if (!members.data) {
    return (
      <RoomFallback
        title="그룹 멤버"
        isPending={members.isPending}
        error={members.error}
        onRetry={() => void members.refetch()}
        onBack={goBack}
      />
    );
  }

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <TopBar onBack={goBack} title="그룹 멤버" />
      <div className="px-4">
        <section className="rounded-3xl border border-grey-100 bg-white">
          <h2 className="px-4 pt-4 text-body-l-semibold text-grey-500">
            전체 멤버 {members.data.length}명
          </h2>
          <ul>
            {meFirst(members.data).map((member) => (
              <li key={member.memberId} className="flex items-center gap-3 p-4">
                {member.profileImageUrl ? (
                  <img
                    src={member.profileImageUrl}
                    alt=""
                    className="size-10 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span
                    aria-hidden
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-salmon-200 text-body-s-semibold text-salmon-600"
                  >
                    {Array.from(member.nickname)[0]}
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate text-body-s-semibold text-grey-900">
                  {member.nickname}
                </span>
                {member.isMe ? (
                  <span className="text-body-s-semibold text-salmon-600">나</span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
