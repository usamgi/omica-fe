import { useNavigate } from 'react-router';

import { BottomCta } from '@/shared/ui/bottom-cta';
import { GroupProfile } from '@/shared/ui/group-profile';
import { PageTitle } from '@/shared/ui/page-title';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { JOIN_GROUP_MOCK } from './join-mock';
import { MemberAvatars } from './MemberAvatars';

/**
 * @description 초대받은 그룹을 보여 주고 참여할지 묻는 화면
 *
 * @remarks 초대 확인 API가 없어서 그룹은 목 데이터이고, 닉네임 설정으로 가는 `그룹 참여하기`는 아직 안내만 띄웁니다.
 * @name JoinGroupPage
 */
export function JoinGroupPage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const { name, emoji, createdDate, memberCount, memberAvatars } = JOIN_GROUP_MOCK;

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col gap-31 overflow-y-auto">
        <div className="flex flex-col gap-2">
          <TopBar onBack={() => navigate(-1)} />
          <PageTitle title={`[${name}] 그룹에 참여할까요?`} />
        </div>
        <div className="flex flex-col items-center gap-16">
          <GroupProfile emoji={emoji} name={name} createdDate={createdDate} />
          <MemberAvatars avatars={memberAvatars} memberCount={memberCount} />
        </div>
      </div>
      <BottomCta
        label="그룹 참여하기"
        onClick={() => showToast('아직 준비 중이에요', { hasCheck: false })}
      />
    </main>
  );
}
