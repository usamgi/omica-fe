import { useState } from 'react';
import { useNavigate } from 'react-router';

import { startScreenTransition } from '@/shared/hooks/use-transition-navigate';
import { useGroupProfileStore } from '@/shared/stores/group-profile';
import { useToast } from '@/shared/ui/toast';

import { GroupEmojiForm } from './GroupEmojiForm';

/**
 * @description 그룹 대표 이모지 수정 화면
 *
 * @remarks 그룹 내 설정의 "그룹 대표 이모지 변경"으로 들어옵니다. 지금 이모지가 골라진 채 시작하고, 완료를 누르면 이모지를 바꾼 뒤 설정으로 돌아갑니다. 뒤로 가기로 나가면 바꾸지 않습니다.
 * @name GroupEmojiEditPage
 */
export function GroupEmojiEditPage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const savedEmoji = useGroupProfileStore((state) => state.emoji);
  const setSavedEmoji = useGroupProfileStore((state) => state.setEmoji);
  const [emoji, setEmoji] = useState(savedEmoji);

  const goBack = () => startScreenTransition('back', () => void navigate(-1));
  const save = () => {
    setSavedEmoji(emoji);
    showToast('대표 이모지를 바꿨어요');
    goBack();
  };

  return (
    <GroupEmojiForm
      emoji={emoji}
      onSelect={setEmoji}
      submitLabel="완료"
      onSubmit={save}
      onBack={goBack}
    />
  );
}
