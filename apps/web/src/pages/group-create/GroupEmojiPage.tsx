import { useNavigate } from 'react-router';

import { useGroupCreateStore } from './group-create-store';
import { GroupEmojiForm } from './GroupEmojiForm';

/**
 * @description 그룹 만들기의 둘째 화면. 그룹을 대표할 이모지를 고릅니다.
 *
 * @name GroupEmojiPage
 */
export function GroupEmojiPage() {
  const navigate = useNavigate();
  const emoji = useGroupCreateStore((state) => state.emoji);
  const selectEmoji = useGroupCreateStore((state) => state.selectEmoji);

  return (
    <GroupEmojiForm
      emoji={emoji}
      onSelect={selectEmoji}
      submitLabel="다음"
      onSubmit={() => navigate('/groups/new/nickname')}
      onBack={() => navigate(-1)}
    />
  );
}
