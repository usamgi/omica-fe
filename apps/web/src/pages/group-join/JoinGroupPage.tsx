import { useQuery } from '@tanstack/react-query';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router';

import { formatCreatedDate } from '@/pages/group-create/invite';
import { inviteQueries } from '@/services/invites/queries';
import { useAppBack } from '@/shared/app-back/use-app-back';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { GroupProfile } from '@/shared/ui/group-profile';
import { PageTitle } from '@/shared/ui/page-title';
import { TopBar } from '@/shared/ui/top-bar';

import { getInviteBlock, type InviteBlock, isFromInviteLink, joinStepPath } from './invite-code';
import { MemberAvatars } from './MemberAvatars';

/** 들어갈 수 없을 때 화면 제목 */
const BLOCK_TITLES: Record<InviteBlock, string> = {
  invalid: '초대 링크나 코드를 다시 확인해 주세요',
  joined: '이미 참여 중인 그룹이에요',
  full: '그룹의 인원이 다 찼어요',
};

/** 들어갈 수 없을 때 아래 버튼 문구. 이미 참여 중이면 그 그룹으로, 나머지는 초대 링크 입력으로 갑니다. */
const BLOCK_CTA_LABELS = {
  invalid: '다시 입력하기',
  joined: '그룹으로 이동하기',
  full: '다른 그룹 참여하기',
} as const;

/**
 * @description 초대받은 그룹을 보여 주고 참여할지 묻는 화면
 *
 * @remarks 주소의 `code`로 초대를 읽어 그룹 이름, 이모지, 개설일, 멤버를 보여 줍니다. `그룹 참여하기`를 누르면 그 그룹에서 쓸 닉네임을 정하러 갑니다. 코드가 없거나 초대를 읽지 못하면 코드 입력으로 돌려보냅니다. 초대 링크로 바로 들어왔으면 뒤로 가기 버튼이 없어 앱의 뒤로 가기는 홈으로 가고, 코드 입력을 거쳐 왔을 때만 버튼이 있습니다.
 * 들어갈 수 없는 초대(잘못된 링크, 이미 참여 중, 정원 초과)면 그룹 프로필과 멤버를 숨기고 까닭과 다음 버튼만 보여 줍니다(시안 GRP-02 Invalid).
 * @name JoinGroupPage
 */
export function JoinGroupPage() {
  const navigate = useNavigate();
  const isFromLink = isFromInviteLink(useLocation().state);
  const code = useSearchParams()[0].get('code') ?? '';
  const invite = useQuery({ ...inviteQueries.detail(code), enabled: code !== '' });
  useAppBack(() => void navigate('/home', { replace: true }), isFromLink);

  if (code === '' || invite.isError) return <Navigate to="/groups/join" replace />;
  if (!invite.data) return <main aria-busy className="h-full bg-grey-50" />;

  const block = getInviteBlock(invite.data);

  if (block) {
    const { roomId } = invite.data;
    const goNext = () => {
      if (block === 'joined') void navigate(`/groups/${roomId}`, { replace: true });
      // 코드를 입력해 왔으면 그 화면으로 돌아가고, 링크로 왔으면 이 화면을 코드 입력으로 바꿔 끼운다
      else if (isFromLink) void navigate('/groups/join', { replace: true });
      else void navigate(-1);
    };

    return (
      <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
        <div className={`flex min-h-0 flex-1 flex-col gap-2 ${isFromLink ? 'pt-16' : ''}`}>
          {!isFromLink && <TopBar onBack={() => void navigate(-1)} />}
          <PageTitle title={BLOCK_TITLES[block]} />
        </div>
        <BottomCta label={BLOCK_CTA_LABELS[block]} onClick={goNext} />
      </main>
    );
  }

  const { roomName, emoji, roomCreatedAt, members, memberCount } = invite.data;

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col gap-31 overflow-y-auto">
        <div className={`flex flex-col gap-2 ${isFromLink ? 'pt-16' : ''}`}>
          {!isFromLink && <TopBar onBack={() => void navigate(-1)} />}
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
            caption={`멤버 ${memberCount}명이 함께하고 있어요`}
          />
        </div>
      </div>
      <BottomCta
        label="그룹 참여하기"
        onClick={() => void navigate(joinStepPath('nickname', code))}
      />
    </main>
  );
}
