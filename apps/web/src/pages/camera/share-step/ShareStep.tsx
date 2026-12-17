import type { Shot } from '@/pages/camera/use-shot';
import { useMyRooms } from '@/services/rooms/use-my-rooms';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { QueryFallback } from '@/shared/ui/query-fallback';
import { TopBar } from '@/shared/ui/top-bar';

import { type GroupSections, topGroupId } from './group-order';
import { GroupPicker } from './GroupPicker';
import { toGroupSections } from './share-group-mapper';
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
    <>
      <TopBar title="전송하기" onBack={() => (isSending ? undefined : onBack())} />
      <div
        className="min-h-0 flex-1 [scrollbar-width:none] overflow-y-auto [&::-webkit-scrollbar]:hidden"
        aria-busy={isSending}
      >
        <div className="flex flex-col gap-8 pt-7 pb-40">
          <ShotSummary
            photoUrl={shot.url}
            caption={caption}
            onRetake={onRetake}
            isRetakeDisabled={isSending}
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
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 [&_button]:pointer-events-auto">
        <BottomCta
          label="다음"
          disabled={selectedIds.size === 0 || isSending || dailyMissionId === null}
          onClick={() => void send([...selectedIds])}
        />
      </div>
    </>
  );
}
