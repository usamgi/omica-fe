import { BottomCta } from '@/shared/ui/bottom-cta';
import { PageTitle } from '@/shared/ui/page-title';
import { TopBar } from '@/shared/ui/top-bar';

import { EmojiGrid } from './EmojiGrid';

interface GroupEmojiFormProps {
  emoji: string | null;
  onSelect: (emoji: string) => void;
  /** 하단 버튼 문구. 만들 때는 `다음`, 고칠 때는 `완료`입니다. */
  submitLabel: string;
  onSubmit: () => void;
  onBack: () => void;
}

/**
 * @description 그룹 대표 이모지를 고르는 화면 틀. 그룹 만들기와 대표 이모지 수정이 함께 씁니다.
 *
 * @remarks 이모지를 고르기 전에는 하단 버튼을 누를 수 없습니다.
 * @internal
 */
export function GroupEmojiForm({
  emoji,
  onSelect,
  submitLabel,
  onSubmit,
  onBack,
}: GroupEmojiFormProps) {
  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col gap-31 overflow-y-auto">
        <div className="flex flex-col gap-2">
          <TopBar onBack={onBack} />
          <PageTitle
            title={
              <>
                그룹을 대표할
                <br />
                이모지를 선택해주세요
              </>
            }
            description={
              <>
                이 그룹과 어울리는 이모지를 골라보세요
                <br />
                그룹 대표 이모지는 나중에도 변경할 수 있어요
              </>
            }
          />
        </div>
        <div className="px-4">
          <EmojiGrid selected={emoji} onSelect={onSelect} />
        </div>
      </div>
      <BottomCta label={submitLabel} disabled={!emoji} onClick={onSubmit} />
    </main>
  );
}
