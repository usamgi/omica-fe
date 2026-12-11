import { useNavigate } from 'react-router';

import { useGroupCreateStore } from './group-create-store';
import { GroupNicknameForm } from './GroupNicknameForm';

/**
 * @description 그룹 만들기의 셋째 화면. 이 그룹에서만 쓸 닉네임을 정합니다.
 *
 * @remarks 닉네임은 프로필 닉네임과 같은 규칙(빈칸 포함 8자)을 따릅니다. 빈칸만 넣으면 `다음`을 누를 수 없습니다.
 * @name GroupNicknamePage
 */
export function GroupNicknamePage() {
  const navigate = useNavigate();
  const nickname = useGroupCreateStore((state) => state.nickname);
  const setNickname = useGroupCreateStore((state) => state.setNickname);

  return (
    <GroupNicknameForm
      nickname={nickname}
      onChange={setNickname}
      submitLabel="다음"
      onSubmit={() => navigate('/groups/new/invite')}
      onBack={() => navigate(-1)}
    />
  );
}
