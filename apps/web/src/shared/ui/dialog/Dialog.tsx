import { useEffect, useId } from 'react';

import { Scrim } from '@/shared/ui/scrim';

interface DialogProps {
  isOpen: boolean;
  /** 막, 취소 버튼, Esc로 닫을 때 불립니다. */
  onClose: () => void;
  title: string;
  /** 제목 아래 설명. 줄바꿈(`\n`) 자리에서 줄이 바뀝니다. */
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  /** 넘기면 확인 버튼 왼쪽에 취소 버튼이 생기고, 누르면 `onClose`가 불립니다. */
  cancelLabel?: string;
}

const BUTTON_CLASS =
  'flex h-13 flex-1 items-center justify-center rounded-full px-6 text-body-m-semibold';

/**
 * 화면 가운데에 뜨는 확인 팝업입니다. 뒤에 `Scrim`을 함께 깝니다.
 *
 * @remarks
 * 닫혀 있을 때도 그려 둔 채 투명하게 두어, 열고 닫힐 때 서서히 나타나고 사라집니다. 닫혀 있으면 누를 수도, 화면 낭독기가 읽을 수도 없습니다.
 */
export function Dialog({
  isOpen,
  onClose,
  title,
  description,
  confirmLabel,
  onConfirm,
  cancelLabel,
}: DialogProps) {
  const titleId = useId();
  const descriptionId = useId();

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
        role="alertdialog"
        aria-modal
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`fixed top-1/2 left-1/2 z-50 flex w-80 -translate-1/2 flex-col gap-6 rounded-3xl border border-grey-100 bg-white px-6 pt-8 pb-6 transition-[opacity,visibility] duration-250 ${isOpen ? 'opacity-100' : 'invisible opacity-0'}`}
      >
        <div className="flex flex-col gap-2 text-center">
          <h2 id={titleId} className="text-heading-h2 text-grey-900">
            {title}
          </h2>
          <p id={descriptionId} className="text-body-s-medium whitespace-pre-line text-grey-500">
            {description}
          </p>
        </div>
        <div className="flex gap-2">
          {cancelLabel ? (
            <button
              type="button"
              onClick={onClose}
              className={`${BUTTON_CLASS} bg-grey-50 text-grey-900`}
            >
              {cancelLabel}
            </button>
          ) : null}
          <button
            type="button"
            onClick={onConfirm}
            className={`${BUTTON_CLASS} bg-salmon-600 text-white`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </>
  );
}
