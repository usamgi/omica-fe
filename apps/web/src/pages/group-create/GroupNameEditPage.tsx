import { useState } from 'react';
import { useNavigate } from 'react-router';

import { startScreenTransition } from '@/shared/hooks/use-transition-navigate';
import { useGroupProfileStore } from '@/shared/stores/group-profile';
import { useToast } from '@/shared/ui/toast';

import { GroupNameForm } from './GroupNameForm';

/**
 * @description 그룹 이름 수정 화면
 *
 * @remarks 그룹 내 설정의 "그룹 이름 변경"으로 들어옵니다. 지금 그룹 이름을 채운 채 시작하고, 완료를 누르면 이름을 바꾼 뒤 설정으로 돌아갑니다. 뒤로 가기로 나가면 바꾸지 않습니다.
 * @name GroupNameEditPage
 */
export function GroupNameEditPage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const savedName = useGroupProfileStore((state) => state.name);
  const setSavedName = useGroupProfileStore((state) => state.setName);
  const [name, setName] = useState(savedName);

  const goBack = () => startScreenTransition('back', () => void navigate(-1));
  const save = () => {
    setSavedName(name);
    showToast('그룹 이름을 바꿨어요');
    goBack();
  };

  return (
    <GroupNameForm
      name={name}
      onChange={setName}
      submitLabel="완료"
      onSubmit={save}
      onBack={goBack}
    />
  );
}
