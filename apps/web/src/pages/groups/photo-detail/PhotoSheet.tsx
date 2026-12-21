import { useId, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';

import { useCloseOnEscape } from '@/shared/lib/use-close-on-escape';
import { Scrim } from '@/shared/ui/scrim';

/** 아래로 이만큼 넘게 끌고 놓으면 닫힙니다. */
const CLOSE_DISTANCE = 80;
/** 아래로 이만큼 넘게 움직여야 시트를 끕니다. */
const DRAG_START_DISTANCE = 8;

interface PhotoSheetProps {
  isOpen: boolean;
  /** 제목 줄이나 막을 누르거나, 아래로 끌거나, Esc를 누르면 불립니다. */
  onClose: () => void;
  title: string;
  /** 막은 그대로 두고 시트만 화면 아래로 내립니다. 시트에서 이모티콘을 끌어 꺼낼 때 씁니다 (ROM-04e1). */
  isLowered?: boolean;
  /** 화면 키보드가 가린 높이(px). 시트가 그만큼 올라가 키보드 위에 붙습니다 (ROM-04d1). */
  keyboardHeight?: number;
  children: ReactNode;
}

/**
 * @description 사진 상세의 어두운 시트. 이모티콘 더보기(ROM-04e)와 댓글(ROM-04d)이 함께 씁니다.
 *
 * @remarks
 * 공통 `BottomSheet`와 바탕, 제목, 둥글기가 달라 사진 상세 안에 둡니다. 막은 공통 `Scrim`을 씁니다.
 * 이모티콘 줄과 입력 줄은 이 시트보다 위에 떠 있어야 하므로 부모가 `z-60`으로 올립니다.
 * 목록을 맨 위까지 올린 상태에서 아래로 8px 넘게 당기면 시트가 손가락을 따라옵니다. 스크롤하는 목록에는 `data-sheet-scroll`을 붙입니다.
 */
export function PhotoSheet({
  isOpen,
  onClose,
  title,
  isLowered = false,
  keyboardHeight = 0,
  children,
}: PhotoSheetProps) {
  const titleId = useId();
  const [dragY, setDragY] = useState<number | null>(null);

  useCloseOnEscape(isOpen, onClose);

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary) return;
    const scroller = (event.target as Element).closest('[data-sheet-scroll]');
    if (scroller && scroller.scrollTop > 0) return;
    const { pointerId } = event;
    const start = { x: event.clientX, y: event.clientY };
    let isDragging = false;
    let distance = 0;

    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const dx = e.clientX - start.x;
      distance = e.clientY - start.y;
      isDragging ||= distance > DRAG_START_DISTANCE && distance > Math.abs(dx);
      if (isDragging) setDragY(Math.max(distance, 0));
    };
    const end = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      setDragY(null);
      if (isDragging && e.type === 'pointerup' && distance > CLOSE_DISTANCE) onClose();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  const isShown = isOpen && !isLowered;
  // 끄는 동안은 손가락을 그대로 따라오고, 놓으면 0.28초, 열 때는 0.34초 동안 움직인다
  const motion =
    dragY !== null
      ? ''
      : isShown
        ? 'transition-[translate,visibility,bottom] duration-340 ease-(--ease-screen)'
        : `transition-[translate,visibility] duration-280 ${isLowered ? 'ease-in' : 'ease-(--ease-screen)'}`;

  return (
    <>
      <Scrim isOpen={isOpen} onClick={onClose} />
      <div
        role="dialog"
        aria-modal
        aria-labelledby={titleId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        onPointerDown={startDrag}
        style={{ bottom: keyboardHeight, translate: dragY === null ? undefined : `0 ${dragY}px` }}
        className={`fixed inset-x-0 bottom-0 z-50 flex flex-col overflow-hidden rounded-t-4xl bg-grey-800 shadow-[0_12px_32px_#10346624] ${motion} ${isShown ? 'translate-y-0' : 'translate-y-[105%]'} ${isOpen ? '' : 'invisible'}`}
      >
        <div className="flex shrink-0 flex-col items-center gap-3.75 pt-2.5 pb-3.5">
          <span aria-hidden className="h-1.25 w-10 rounded-[3px] bg-white-opacity-200" />
          <h2 className="text-title-month text-white">
            <button type="button" aria-label={`${title} 닫기`} onClick={onClose}>
              <span id={titleId}>{title}</span>
            </button>
          </h2>
        </div>
        {children}
      </div>
    </>
  );
}
