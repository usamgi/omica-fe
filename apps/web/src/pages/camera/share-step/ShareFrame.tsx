import type { ReactNode } from 'react';

import { BottomCta } from '@/shared/ui/bottom-cta';
import { TopBar } from '@/shared/ui/top-bar';

interface ShareFrameProps {
  /** 보내는 중이면 `true`. 전송 버튼을 막고 스피너를 보입니다. */
  isSending: boolean;
  /** 뒤로 가기를 막을 때 `true`. 이미 서버에 닿았을 수 있어 취소할 수 없는 동안 막습니다. */
  isBackLocked: boolean;
  /** 고른 그룹이 없는 때처럼 아직 보낼 수 없으면 `false`입니다. */
  canSend: boolean;
  onBack: () => void;
  onSend: () => void;
  /** 보낼 사진과 그룹 목록 */
  children: ReactNode;
}

/**
 * @description 그룹을 골라 사진을 보내는 화면의 틀
 *
 * @remarks
 * `relative`인 부모 안에 두어야 전송 버튼이 화면 아래에 붙습니다.
 * @internal
 * @name ShareFrame
 */
export function ShareFrame({
  isSending,
  isBackLocked,
  canSend,
  onBack,
  onSend,
  children,
}: ShareFrameProps) {
  return (
    <>
      <TopBar title="전송하기" onBack={() => (isBackLocked ? undefined : onBack())} />
      <div
        className="min-h-0 flex-1 [scrollbar-width:none] overflow-y-auto [&::-webkit-scrollbar]:hidden"
        aria-busy={isSending}
      >
        <div className="flex flex-col gap-6 pt-6 pb-40">{children}</div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 [&_button]:pointer-events-auto">
        <BottomCta label="다음" disabled={!canSend} isLoading={isSending} onClick={onSend} />
      </div>
    </>
  );
}
