import { Navigate, useNavigate } from 'react-router';

import { useCreateRoom } from '@/services/rooms/use-create-room';

import { useGroupCreateStore } from './group-create-store';
import { GroupNicknameForm } from './GroupNicknameForm';

/**
 * @description 그룹 만들기의 셋째 화면. 이 그룹에서만 쓸 닉네임을 정합니다.
 *
 * @remarks 닉네임은 프로필 닉네임과 같은 규칙(빈칸 포함 8자)을 따릅니다. 빈칸만 넣으면 `다음`을 누를 수 없습니다.
 * `다음`을 누르면 앞 화면들의 이름, 이모지와 함께 그룹을 만들고, 만들어지면 응답(초대 코드, 링크, 개설일)을 저장소에 두고 멤버 초대로 갑니다. 실패하면 이 화면에 남습니다.
 * 새로고침 등으로 이름이나 이모지가 사라졌으면 그룹 만들기 처음으로 돌려보냅니다.
 * @name GroupNicknamePage
 */
export function GroupNicknamePage() {
  const navigate = useNavigate();
  const name = useGroupCreateStore((state) => state.name);
  const emoji = useGroupCreateStore((state) => state.emoji);
  const nickname = useGroupCreateStore((state) => state.nickname);
  const setNickname = useGroupCreateStore((state) => state.setNickname);
  const setCreatedRoom = useGroupCreateStore((state) => state.setCreatedRoom);
  const createRoom = useCreateRoom();

  if (name.trim() === '' || emoji === null) return <Navigate to="/groups/new" replace />;

  return (
    <GroupNicknameForm
      nickname={nickname}
      onChange={setNickname}
      submitLabel="다음"
      isSubmitting={createRoom.isPending}
      onSubmit={() =>
        createRoom.mutate(
          { name, emoji, nickname },
          {
            onSuccess: (room) => {
              setCreatedRoom(room);
              void navigate('/groups/new/invite');
            },
          },
        )
      }
      onBack={() => navigate(-1)}
    />
  );
}
