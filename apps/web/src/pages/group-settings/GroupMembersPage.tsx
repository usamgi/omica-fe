import { useNavigate } from 'react-router';

import { startScreenTransition } from '@/shared/hooks/use-transition-navigate';
import { TopBar } from '@/shared/ui/top-bar';

import { MOCK_GROUP_MEMBERS } from './mock/group';

/**
 * @description 그룹 멤버 화면 (ROM-05)
 *
 * @remarks 그룹 내 설정의 "그룹 멤버"로 들어옵니다. 서버가 붙기 전에는 `mock/`의 멤버를 보여 줍니다.
 * @internal
 * @name GroupMembersPage
 */
export function GroupMembersPage() {
  const navigate = useNavigate();

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <TopBar
        onBack={() => startScreenTransition('back', () => void navigate(-1))}
        title="그룹 멤버"
      />
      <section className="mx-4 rounded-3xl border border-grey-100 bg-white">
        <h2 className="px-4 pt-4 text-body-l-semibold text-grey-500">
          전체 멤버 {MOCK_GROUP_MEMBERS.length}명
        </h2>
        <ul>
          {MOCK_GROUP_MEMBERS.map((member) => (
            <li key={member.id} className="flex items-center gap-3 p-4">
              <img
                src={member.avatarUrl}
                alt=""
                className="size-10 shrink-0 rounded-full object-cover"
              />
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
    </main>
  );
}
