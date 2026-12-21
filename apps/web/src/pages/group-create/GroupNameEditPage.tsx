import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { RoomDetailGate } from '@/pages/group-settings/RoomDetailGate';
import { useUpdateRoom } from '@/services/rooms/use-room-settings';
import { startScreenTransition } from '@/shared/hooks/use-transition-navigate';
import { useToast } from '@/shared/ui/toast';

import { GroupNameForm } from './GroupNameForm';

/**
 * @description 그룹 이름 수정 화면
 *
 * @remarks 그룹 내 설정의 "그룹 이름 변경"으로 들어옵니다. 지금 그룹 이름을 채운 채 시작하고, 완료를 누르면 서버에서 바꾼 뒤 설정으로 돌아갑니다. 실패하면 이 화면에 남고, 뒤로 가기로 나가면 바꾸지 않습니다.
 * @name GroupNameEditPage
 */
export function GroupNameEditPage() {
  const navigate = useNavigate();
  const { groupId = '' } = useParams();
  const goBack = () => startScreenTransition('back', () => void navigate(-1));

  return (
    <RoomDetailGate roomId={groupId} onBack={goBack}>
      {(room) => <NameEdit roomId={groupId} saved={room.name} onDone={goBack} />}
    </RoomDetailGate>
  );
}

interface NameEditProps {
  roomId: string;
  saved: string;
  onDone: () => void;
}

function NameEdit({ roomId, saved, onDone }: NameEditProps) {
  const showToast = useToast();
  const [name, setName] = useState(saved);
  const update = useUpdateRoom(roomId);

  return (
    <GroupNameForm
      name={name}
      onChange={setName}
      submitLabel="완료"
      onSubmit={() => {
        if (update.isPending) return;
        update.mutate(
          { name },
          {
            onSuccess: () => {
              showToast('그룹 이름을 바꿨어요');
              onDone();
            },
          },
        );
      }}
      onBack={onDone}
    />
  );
}
