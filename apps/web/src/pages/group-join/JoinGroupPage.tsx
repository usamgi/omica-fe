import { useQuery } from '@tanstack/react-query';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';

import { formatCreatedDate } from '@/pages/group-create/invite';
import { inviteQueries } from '@/services/invites/queries';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { GroupProfile } from '@/shared/ui/group-profile';
import { PageTitle } from '@/shared/ui/page-title';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { getInviteBlockMessage, isFromInviteLink, joinStepPath } from './invite-code';
import { MemberAvatars } from './MemberAvatars';

/**
 * @description 초대받은 그룹을 보여 주고 참여할지 묻는 화면
 *
 * @remarks 주소의 `code`로 초대를 읽어 그룹 이름, 이모지, 개설일, 멤버를 보여 줍니다. `그룹 참여하기`를 누르면 그 그룹에서 쓸 닉네임을 정하러 갑니다. 코드가 없거나 초대를 읽지 못하면 코드 입력으로 돌려보냅니다. 초대 링크로 들어왔으면 이전 화면이 앱 밖이나 로그인이라 뒤로 가기는 홈으로 갑니다.
 * @name JoinGroupPage
 */
export function JoinGroupPage() {
  const navigate = useNavigate();
  const isFromLink = isFromInviteLink(useLocation().state);
  const showToast = useToast();
  const code = useSearchParams()[0].get('code') ?? '';
  const invite = useQuery({ ...inviteQueries.detail(code), enabled: code !== '' });

  if (code === '' || invite.isError) return <Navigate to="/groups/join" replace />;
  if (!invite.data) return <main aria-busy className="h-full bg-grey-50" />;

  const { roomName, emoji, roomCreatedAt, members, memberCount } = invite.data;

  const startJoin = () => {
    const blockMessage = invite.data ? getInviteBlockMessage(invite.data) : null;
    if (blockMessage) showToast(blockMessage, { hasCheck: false });
    else void navigate(joinStepPath('nickname', code));
  };

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col gap-31 overflow-y-auto">
        <div className="flex flex-col gap-2">
          <TopBar
            onBack={() => (isFromLink ? navigate('/home', { replace: true }) : navigate(-1))}
          />
          <PageTitle title={`[${roomName}] 그룹에 참여할까요?`} />
        </div>
        <div className="flex flex-col items-center gap-16">
          <GroupProfile
            emoji={emoji}
            name={roomName}
            createdDate={formatCreatedDate(new Date(roomCreatedAt))}
          />
          <MemberAvatars
            members={members}
            memberCount={memberCount}
            caption={`${memberCount}명의 친구들이 기다리고 있어요`}
          />
        </div>
      </div>
      <BottomCta label="그룹 참여하기" onClick={startJoin} />
    </main>
  );
}
