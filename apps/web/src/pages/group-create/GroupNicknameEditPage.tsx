import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { RoomDetailGate } from '@/pages/group-settings/RoomDetailGate';
import { useUpdateMyRoomNickname } from '@/services/rooms/use-room-settings';
import { startScreenTransition } from '@/shared/hooks/use-transition-navigate';
import { useToast } from '@/shared/ui/toast';

import { GroupNicknameForm } from './GroupNicknameForm';

/**
 * @description 이 그룹에서 쓰는 내 닉네임 수정 화면
 *
 * @remarks 그룹 내 설정의 "내 닉네임 변경"으로 들어옵니다. 지금 닉네임을 채운 채 시작하고, 완료를 누르면 서버에서 바꾼 뒤 설정으로 돌아갑니다. 실패하면 이 화면에 남고, 뒤로 가기로 나가면 바꾸지 않습니다.
 * @name GroupNicknameEditPage
 */
export function GroupNicknameEditPage() {
  const navigate = useNavigate();
  const { groupId = '' } = useParams();
  const goBack = () => startScreenTransition('back', () => void navigate(-1));

  return (
    <RoomDetailGate roomId={groupId} onBack={goBack}>
      {(room) => <NicknameEdit roomId={groupId} saved={room.myNickname} onDone={goBack} />}
    </RoomDetailGate>
  );
}

interface NicknameEditProps {
  roomId: string;
  saved: string;
  onDone: () => void;
}

function NicknameEdit({ roomId, saved, onDone }: NicknameEditProps) {
  const showToast = useToast();
  const [nickname, setNickname] = useState(saved);
  const update = useUpdateMyRoomNickname(roomId);

  return (
    <GroupNicknameForm
      nickname={nickname}
      onChange={setNickname}
      submitLabel="완료"
      isSubmitting={update.isPending}
      onSubmit={() =>
        update.mutate(nickname, {
          onSuccess: () => {
            showToast('닉네임을 바꿨어요');
            onDone();
          },
        })
      }
      onBack={onDone}
    />
  );
}
