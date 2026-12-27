import { useEffect, useEffectEvent, useRef } from 'react';

import { useAppBack } from '@/shared/app-back/use-app-back';
import { Scrim } from '@/shared/ui/scrim';

interface AddRoomSheetProps {
  isOpen: boolean;
  /** 바깥이나 Esc, 앱의 뒤로 가기를 누르면 불립니다. */
  onClose: () => void;
  /** "그룹 만들기"를 누르면 불립니다. */
  onCreateRoom: () => void;
  /** "초대 링크·코드로 참여하기"를 누르면 불립니다. */
  onJoinWithLink: () => void;
}

const OPTION =
  'flex h-14 w-full cursor-pointer items-center border-t border-grey-50 px-5 text-left text-body-m-semibold text-grey-900';

/** 시트 끝 버튼에서 Tab을 누르면 반대쪽 끝 버튼으로 돌립니다. 막 뒤의 탭 바와 보드 칸으로 포커스가 나가지 않게 합니다. */
function keepFocusInside(event: KeyboardEvent, sheet: HTMLElement | null) {
  const buttons = sheet?.querySelectorAll('button');
  if (!sheet || !buttons?.length) return;

  const first = buttons[0];
  const last = buttons[buttons.length - 1];
  const edge = event.shiftKey ? first : last;
  const isInside = sheet.contains(document.activeElement);
  if (isInside && document.activeElement !== edge) return;

  event.preventDefault();
  (event.shiftKey ? last : first).focus({ preventScroll: true });
}

/** 제목의 id를 시트가 이름으로 씁니다. */
function SheetHeader() {
  return (
    <>
      <div aria-hidden className="flex justify-center px-2.5 py-2">
        <span className="h-1.25 w-10 rounded-[3px] bg-grey-200" />
      </div>
      <div className="flex flex-col gap-4 px-4 py-2">
        <h2 id="add-room-sheet-title" className="text-heading-h1 text-grey-1000">
          그룹 추가
        </h2>
        <p className="text-body-l-semibold text-grey-400">
          새 그룹을 만들거나 초대 링크·코드로 참여해요
        </p>
      </div>
    </>
  );
}

/**
 * @description 새 그룹을 만들거나 초대 링크나 코드로 그룹에 참여하는 바텀시트
 *
 * @remarks
 * 열림 상태는 호출부가 갖습니다. 열리면 첫 버튼으로, 닫히면 열기 전 자리로 포커스를 옮기고, 열린 동안 Tab은 시트 안에서만 돕니다. 시트가 아직 화면 밖일 때 포커스가 가면 화면이 튀어서, 옮길 때 스크롤하지 않습니다.
 * @internal
 * @name AddRoomSheet
 */
export function AddRoomSheet({ isOpen, onClose, onCreateRoom, onJoinWithLink }: AddRoomSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const firstOptionRef = useRef<HTMLButtonElement>(null);
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === 'Escape') onClose();
    if (event.key === 'Tab') keepFocusInside(event, sheetRef.current);
  });

  useAppBack(onClose, isOpen);

  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement;
    firstOptionRef.current?.focus({ preventScroll: true });

    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    document.addEventListener('keydown', listener);

    return () => {
      document.removeEventListener('keydown', listener);
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
  }, [isOpen]);

  return (
    <>
      <Scrim isOpen={isOpen} onClick={onClose} />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal
        aria-labelledby="add-room-sheet-title"
        inert={!isOpen}
        aria-hidden={!isOpen}
        className={`fixed inset-x-0 bottom-0 z-50 flex flex-col overflow-hidden rounded-t-3xl bg-grey-50 pb-[max(2.125rem,env(safe-area-inset-bottom))] shadow-sheet transition-transform duration-340 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none ${isOpen ? 'translate-y-0' : 'translate-y-[105%]'}`}
      >
        <SheetHeader />
        <div className="flex flex-col">
          <button ref={firstOptionRef} type="button" onClick={onCreateRoom} className={OPTION}>
            그룹 만들기
          </button>
          <button type="button" onClick={onJoinWithLink} className={OPTION}>
            초대 링크·코드로 참여하기
          </button>
        </div>
      </div>
    </>
  );
}
