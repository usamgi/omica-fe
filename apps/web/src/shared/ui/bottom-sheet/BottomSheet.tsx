import { useEffect, useId, type ReactNode } from 'react';

import { Scrim } from '@/shared/ui/scrim';

interface BottomSheetProps {
  isOpen: boolean;
  /** 막을 누르거나 Esc를 누르면 불립니다. */
  onClose: () => void;
  title: string;
  description?: string;
  /** 제목 아래 내용. 목록이면 `BottomSheetAction`을 넣습니다. */
  children: ReactNode;
  /**
   * 입력칸이 있어 키보드 바로 위에 붙는 시트면 `true`. 아래 여백이 홈 인디케이터 자리(34px) 대신 16px이 됩니다.
   * @default false
   */
  isAboveKeyboard?: boolean;
}

/**
 * 화면 아래에서 올라오는 시트입니다. 뒤에 `Scrim`을 함께 깝니다.
 *
 * @remarks
 * 닫혀 있을 때도 그려 둔 채 아래로 내려 두어, 열고 닫힐 때 미끄러집니다. 닫혀 있으면 누를 수도, 화면 낭독기가 읽을 수도 없습니다.
 */
export function BottomSheet({
  isOpen,
  onClose,
  title,
  description,
  children,
  isAboveKeyboard = false,
}: BottomSheetProps) {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isOpen, onClose]);

  return (
    <>
      <Scrim isOpen={isOpen} onClick={onClose} />
      <div
        role="dialog"
        aria-modal
        aria-labelledby={titleId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`fixed inset-x-0 bottom-0 z-50 overflow-hidden rounded-t-3xl bg-grey-50 ${isAboveKeyboard ? 'pb-4' : 'pb-[max(2.125rem,env(safe-area-inset-bottom))]'} shadow-[0_-4px_16px_#1034661a] transition-[translate,visibility] duration-250 ${isOpen ? 'translate-y-0' : 'invisible translate-y-full'}`}
      >
        <div className="flex justify-center p-2.5">
          <span className="h-1.25 w-10 rounded-[3px] bg-grey-200" />
        </div>
        <div className="flex flex-col gap-4 px-4 py-2">
          <h2 id={titleId} className="text-heading-h1 text-grey-1000">
            {title}
          </h2>
          {description ? <p className="text-body-l-semibold text-grey-400">{description}</p> : null}
        </div>
        {children}
      </div>
    </>
  );
}
