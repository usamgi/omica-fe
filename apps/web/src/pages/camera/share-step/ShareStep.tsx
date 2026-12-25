import type { Shot } from '@/pages/camera/use-shot';
import { useMyRooms } from '@/services/rooms/use-my-rooms';
import { QueryFallback } from '@/shared/ui/query-fallback';

import { type GroupSections, topGroupId } from './group-order';
import { GroupPicker } from './GroupPicker';
import { toGroupSections } from './share-group-mapper';
import { ShareFrame } from './ShareFrame';
import { ShotSummary } from './ShotSummary';
import { useGroupSelection } from './use-group-selection';
import { useSending } from './use-sending';

function groupIds(sections: GroupSections | undefined) {
  if (!sections) return { all: [], initial: [] };

  const top = topGroupId(sections);

  return {
    all: [...sections.favorites, ...sections.others].map(({ id }) => id),
    initial: top ? [top] : [],
  };
}

interface ShareStepProps {
  /** 보낼 사진과 미리보기 URL. URL을 만들고 해제하는 것은 호출부가 맡습니다. */
  shot: Shot;
  caption: string;
  /** 오늘 미션 id. 아직 못 읽었으면 `null`이고 전송 버튼이 꺼집니다. */
  dailyMissionId: number | null;
  /** 헤더의 뒤로 가기. 보내는 중에는 불리지 않습니다. */
  onBack: () => void;
  /** 다시찍기. 보내는 중에는 불리지 않습니다. */
  onRetake: () => void;
  /** 서버에 등록되면 고른 그룹 id와 보내기를 시작한 시각으로 불립니다. 보내는 동안 이 화면이 사라졌으면 불리지 않습니다. */
  onSent: (groupIds: string[], sentAt: number) => void;
}

/**
 * @description 보낼 사진을 확인하고 공유할 그룹을 골라 보내는 공유 단계
 *
 * @remarks
 * 내 그룹을 서버에서 읽고, 받으면 맨 위 그룹 하나를 골라 둡니다. 받기 전에는 전송 버튼이 꺼지고, 보내는 중에는 전송 버튼, 뒤로 가기, 다시찍기, 그룹 선택을 막습니다. `relative`인 부모 안에 두어야 전송 버튼이 화면 아래에 붙습니다.
 * @internal
 * @name ShareStep
 */
export function ShareStep({
  shot,
  caption,
  dailyMissionId,
  onBack,
  onRetake,
  onSent,
}: ShareStepProps) {
  const { data: sections, isPending, error, refetch } = useMyRooms(toGroupSections);
  const ids = groupIds(sections);
  const { selectedIds, toggle, toggleAll } = useGroupSelection(ids.all, ids.initial);
  const { isSending, send } = useSending({ photo: shot.photo, caption, dailyMissionId, onSent });

  return (
    <ShareFrame
      isSending={isSending}
      canSend={selectedIds.size > 0 && dailyMissionId !== null}
      onBack={onBack}
      onSend={() => void send([...selectedIds])}
    >
      <ShotSummary
        photoUrl={shot.url}
        caption={caption}
        retake={{ onRetake, isDisabled: isSending }}
      />
      {sections ? (
        <fieldset disabled={isSending} className="min-w-0">
          <GroupPicker
            sections={sections}
            selectedIds={selectedIds}
            onToggle={toggle}
            onToggleAll={toggleAll}
          />
        </fieldset>
      ) : (
        <QueryFallback subject="그룹" isPending={isPending} error={error} onRetry={refetch} />
      )}
    </ShareFrame>
  );
}
