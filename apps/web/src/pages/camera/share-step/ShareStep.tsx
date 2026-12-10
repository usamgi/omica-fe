import { MOCK_SHARE_GROUPS } from '@/pages/camera/mock/camera';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { TopBar } from '@/shared/ui/top-bar';

import { splitGroups, topGroupId } from './group-order';
import { GroupPicker } from './GroupPicker';
import { ShotSummary } from './ShotSummary';
import { useGroupSelection } from './use-group-selection';
import { useSending } from './use-sending';

const SECTIONS = splitGroups(MOCK_SHARE_GROUPS);
const ALL_GROUP_IDS = [...SECTIONS.favorites, ...SECTIONS.others].map(({ id }) => id);
const TOP_GROUP_ID = topGroupId(SECTIONS);
const INITIAL_IDS = TOP_GROUP_ID ? [TOP_GROUP_ID] : [];

/** 버튼 아래 홈 인디케이터 자리 34입니다. `BottomCta`는 아래 안전 영역만큼만 띄워서, 안전 영역이 0인 브라우저에서는 버튼이 바닥에 붙습니다. 안전 영역과 합쳐 34가 되도록 모자란 만큼 더합니다. */
const HOME_INDICATOR_SPACE = 'pb-[max(0px,calc(2.125rem-env(safe-area-inset-bottom)))]';

interface ShareStepProps {
  /** 보낼 사진의 object URL. 만들고 해제하는 것은 호출부가 맡습니다. */
  photoUrl: string;
  caption: string;
  /** 헤더의 뒤로 가기. 보내는 중에는 불리지 않습니다. */
  onBack: () => void;
  /** 다시찍기. 보내는 중에는 불리지 않습니다. */
  onRetake: () => void;
  /** 전송이 끝나면 고른 그룹 id로 불립니다. 보내는 동안 이 화면이 사라졌으면 불리지 않습니다. */
  onSent: (groupIds: string[]) => void;
}

/**
 * @description 보낼 사진을 확인하고 공유할 그룹을 골라 보내는 공유 단계
 *
 * @remarks
 * 처음 그려질 때 맨 위 그룹 하나를 골라 둡니다. 보내는 중에는 전송 버튼, 뒤로 가기, 다시찍기, 그룹 선택을 막습니다. `relative`인 부모 안에 두어야 전송 버튼이 화면 아래에 붙습니다.
 * @internal
 * @name ShareStep
 */
export function ShareStep({ photoUrl, caption, onBack, onRetake, onSent }: ShareStepProps) {
  const { selectedIds, toggle, toggleAll } = useGroupSelection(ALL_GROUP_IDS, INITIAL_IDS);
  const { isSending, send } = useSending(onSent);

  return (
    <>
      <TopBar title="전송하기" onBack={() => (isSending ? undefined : onBack())} />
      <div
        className="min-h-0 flex-1 [scrollbar-width:none] overflow-y-auto [&::-webkit-scrollbar]:hidden"
        aria-busy={isSending}
      >
        <div className="flex flex-col gap-8 pt-7 pb-40">
          <ShotSummary
            photoUrl={photoUrl}
            caption={caption}
            onRetake={onRetake}
            isRetakeDisabled={isSending}
          />
          <fieldset disabled={isSending} className="min-w-0">
            <GroupPicker
              sections={SECTIONS}
              selectedIds={selectedIds}
              onToggle={toggle}
              onToggleAll={toggleAll}
            />
          </fieldset>
        </div>
      </div>
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-b from-grey-50/0 via-grey-50/75 via-[44.8%] to-grey-50 [&>*]:pointer-events-auto ${HOME_INDICATOR_SPACE}`}
      >
        <BottomCta
          label="다음"
          disabled={selectedIds.size === 0 || isSending}
          onClick={() => void send([...selectedIds])}
        />
      </div>
    </>
  );
}
