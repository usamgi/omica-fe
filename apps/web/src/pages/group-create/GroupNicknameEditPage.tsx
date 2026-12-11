import { useState } from 'react';
import { useNavigate } from 'react-router';

import { startScreenTransition } from '@/shared/hooks/use-transition-navigate';
import { useGroupProfileStore } from '@/shared/stores/group-profile';
import { useToast } from '@/shared/ui/toast';

import { GroupNicknameForm } from './GroupNicknameForm';

/**
 * @description 이 그룹에서 쓰는 내 닉네임 수정 화면
 *
 * @remarks 그룹 내 설정의 "내 닉네임 변경"으로 들어옵니다. 지금 닉네임을 채운 채 시작하고, 완료를 누르면 닉네임을 바꾼 뒤 설정으로 돌아갑니다. 뒤로 가기로 나가면 바꾸지 않습니다.
 * @name GroupNicknameEditPage
 */
export function GroupNicknameEditPage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const savedNickname = useGroupProfileStore((state) => state.myNickname);
  const setSavedNickname = useGroupProfileStore((state) => state.setMyNickname);
  const [nickname, setNickname] = useState(savedNickname);

  const goBack = () => startScreenTransition('back', () => void navigate(-1));
  const save = () => {
    setSavedNickname(nickname);
    showToast('닉네임을 바꿨어요');
    goBack();
  };

  return (
    <GroupNicknameForm
      nickname={nickname}
      onChange={setNickname}
      submitLabel="완료"
      onSubmit={save}
      onBack={goBack}
    />
  );
}
