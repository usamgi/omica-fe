import { useQuery } from '@tanstack/react-query';
import { Navigate, useNavigate, useSearchParams } from 'react-router';

import { formatCreatedDate } from '@/pages/group-create/invite';
import { inviteQueries } from '@/services/invites/queries';
import { useAppBack } from '@/shared/app-back/use-app-back';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { GroupProfile } from '@/shared/ui/group-profile';
import { PageTitle } from '@/shared/ui/page-title';

import { MemberAvatars } from './MemberAvatars';

/**
 * @description 초대받은 그룹에 들어온 뒤 환영하는 화면 (GRP-04)
 *
 * @remarks 주소의 `code`로 초대를 다시 읽어, 들어온 뒤의 멤버를 보여 줍니다. `오늘의 미션 확인하기`나 앱의 뒤로 가기를 누르면 홈으로 갑니다. 참여가 끝났으므로 뒤로 가기가 없고, 코드가 없거나 읽지 못하면 홈으로 보냅니다.
 * @name JoinDonePage
 */
export function JoinDonePage() {
  const navigate = useNavigate();
  const code = useSearchParams()[0].get('code') ?? '';
  const invite = useQuery({ ...inviteQueries.detail(code), enabled: code !== '' });
  const goHome = () => void navigate('/home', { replace: true });
  useAppBack(goHome);

  if (code === '' || invite.isError) return <Navigate to="/home" replace />;
  if (!invite.data) return <main aria-busy className="h-full bg-grey-50" />;

  const { roomName, emoji, roomCreatedAt, members, memberCount } = invite.data;
  // 들어온 뒤라 서버 인원에 내가 들어 있다

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col gap-30 overflow-y-auto pt-16">
        <PageTitle
          title={`[${roomName}]에 오신 걸 환영해요`}
          description="이제 친구들과 함께 오늘의 미션에 참여해 보세요"
        />
        <div className="flex flex-col items-center gap-16 self-center">
          <GroupProfile
            variant="success"
            emoji={emoji}
            name={roomName}
            createdDate={formatCreatedDate(new Date(roomCreatedAt))}
          />
          <MemberAvatars
            members={members}
            memberCount={memberCount}
            caption={`멤버 ${memberCount}명이 함께하고 있어요`}
          />
        </div>
      </div>
      <BottomCta label="오늘의 미션 확인하기" onClick={goHome} />
    </main>
  );
}
