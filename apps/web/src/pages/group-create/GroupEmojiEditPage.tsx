import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import { RoomDetailGate } from '@/pages/group-settings/RoomDetailGate';
import { useUpdateRoom } from '@/services/rooms/use-room-settings';
import { startScreenTransition } from '@/shared/hooks/use-transition-navigate';
import { useToast } from '@/shared/ui/toast';

import { GroupEmojiForm } from './GroupEmojiForm';

/**
 * @description 그룹 대표 이모지 수정 화면
 *
 * @remarks 그룹 내 설정의 "그룹 대표 이모지 변경"으로 들어옵니다. 지금 이모지가 골라진 채 시작하고, 완료를 누르면 서버에서 바꾼 뒤 설정으로 돌아갑니다. 실패하면 이 화면에 남고, 뒤로 가기로 나가면 바꾸지 않습니다.
 * @name GroupEmojiEditPage
 */
export function GroupEmojiEditPage() {
  const navigate = useNavigate();
  const { groupId = '' } = useParams();
  const goBack = () => startScreenTransition('back', () => void navigate(-1));

  return (
    <RoomDetailGate roomId={groupId} onBack={goBack}>
      {(room) => <EmojiEdit roomId={groupId} saved={room.emoji} onDone={goBack} />}
    </RoomDetailGate>
  );
}

interface EmojiEditProps {
  roomId: string;
  saved: string;
  onDone: () => void;
}

function EmojiEdit({ roomId, saved, onDone }: EmojiEditProps) {
  const showToast = useToast();
  const [emoji, setEmoji] = useState(saved);
  const update = useUpdateRoom(roomId);

  return (
    <GroupEmojiForm
      emoji={emoji}
      onSelect={setEmoji}
      submitLabel="완료"
      onSubmit={() => {
        if (update.isPending) return;
        update.mutate(
          { emoji },
          {
            onSuccess: () => {
              showToast('대표 이모지를 바꿨어요');
              onDone();
            },
          },
        );
      }}
      onBack={onDone}
    />
  );
}
