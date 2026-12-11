import { useNavigate } from 'react-router';

import { useGroupCreateStore } from './group-create-store';
import { GroupNameForm } from './GroupNameForm';

/**
 * @description 그룹 만들기의 첫 화면. 그룹 이름을 정합니다.
 *
 * @remarks 이름은 store에 두어 이모지 화면에서 돌아와도 남아 있습니다.
 * @name GroupNamePage
 */
export function GroupNamePage() {
  const navigate = useNavigate();
  const name = useGroupCreateStore((state) => state.name);
  const setName = useGroupCreateStore((state) => state.setName);

  return (
    <GroupNameForm
      name={name}
      onChange={setName}
      submitLabel="다음"
      onSubmit={() => navigate('/groups/new/emoji')}
      onBack={() => navigate(-1)}
    />
  );
}
