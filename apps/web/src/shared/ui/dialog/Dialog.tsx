import { useEffect, useId, useRef } from 'react';

import { Scrim } from '@/shared/ui/scrim';

interface DialogProps {
  isOpen: boolean;
  /** 막, 취소 버튼, Esc로 닫을 때 불립니다. */
  onClose: () => void;
  /** 낱말 중간에서는 줄을 바꾸지 않습니다. 붙여 둘 곳은 줄바꿈 없는 공백(`\u00A0`)으로 잇습니다. */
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
 * 닫혀 있을 때도 그려 둔 채 투명하게 두어, 열 때 94%에서 커지며 나타나고 닫을 때 작아지며 사라집니다. 닫혀 있으면 `inert`라 누를 수도, Tab으로 갈 수도, 화면 낭독기가 읽을 수도 없습니다.
 * 열리면 포커스를 팝업으로 옮기고, 닫히면 열기 전에 포커스가 있던 곳(보통 팝업을 연 버튼)으로 돌려줍니다.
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
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    // `visibility: hidden`이면 focus()가 무시되므로, 닫힌 팝업은 숨기지 않고 투명하게만 둔다
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.focus();
    return () => opener?.focus();
  }, [isOpen]);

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
        ref={dialogRef}
        tabIndex={-1}
        role="alertdialog"
        aria-modal
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`fixed top-1/2 left-1/2 z-50 flex w-80 -translate-1/2 flex-col gap-6 rounded-3xl border border-grey-100 bg-white px-6 pt-8 pb-6 transition-[opacity,scale] duration-[200ms,220ms] ease-[ease,var(--ease-screen)] outline-none ${isOpen ? 'scale-100 opacity-100' : 'scale-94 opacity-0'}`}
      >
        <div className="flex flex-col gap-2 text-center">
          <h2 id={titleId} className="text-heading-h2 break-keep text-grey-900">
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
