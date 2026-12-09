import { useNavigate } from 'react-router';

import { BottomCta } from '@/shared/ui/bottom-cta';
import { PageTitle } from '@/shared/ui/page-title';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { EmojiGrid } from './EmojiGrid';
import { useGroupCreateStore } from './group-create-store';

/** 닉네임 설정 화면(#55)이 아직 없어서 띄우는 안내입니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';

/**
 * @description 그룹 만들기의 둘째 화면. 그룹을 대표할 이모지를 고릅니다.
 *
 * @name GroupEmojiPage
 */
export function GroupEmojiPage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const emoji = useGroupCreateStore((state) => state.emoji);
  const selectEmoji = useGroupCreateStore((state) => state.selectEmoji);

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col gap-31 overflow-y-auto">
        <div className="flex flex-col gap-2">
          <TopBar onBack={() => navigate(-1)} />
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
          <EmojiGrid selected={emoji} onSelect={selectEmoji} />
        </div>
      </div>
      <BottomCta
        label="다음"
        disabled={!emoji}
        onClick={() => showToast(NOT_READY_MESSAGE, { hasCheck: false })}
      />
    </main>
  );
}
