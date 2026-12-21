import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';

import { GroupNicknameForm } from '@/pages/group-create/GroupNicknameForm';
import { useJoinInvite } from '@/services/invites/use-join-invite';

import { joinStepPath } from './invite-code';

/**
 * @description 초대받은 그룹에서 쓸 닉네임을 정하고 그룹에 들어가는 화면
 *
 * @remarks 그룹 만들기의 닉네임 화면과 같은 틀을 씁니다. `다음`을 누르면 주소의 `code`로 그룹에 들어가고, 들어가면 참여 완료로 바꿔 끼웁니다. 실패하면 이 화면에 남습니다.
 * @name JoinNicknamePage
 */
export function JoinNicknamePage() {
  const navigate = useNavigate();
  const code = useSearchParams()[0].get('code') ?? '';
  const [nickname, setNickname] = useState('');
  const joinInvite = useJoinInvite(code);

  if (code === '') return <Navigate to="/groups/join" replace />;

  return (
    <GroupNicknameForm
      nickname={nickname}
      onChange={setNickname}
      submitLabel="참여하기"
      isSubmitting={joinInvite.isPending}
      onSubmit={() =>
        joinInvite.mutate(nickname, {
          onSuccess: () => navigate(joinStepPath('done', code), { replace: true }),
        })
      }
      onBack={() => navigate(-1)}
    />
  );
}
