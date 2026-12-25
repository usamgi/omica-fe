import {
  type ReactNode,
  type RefObject,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import type { BoardPhoto } from '@/pages/home/home-types';
import { isMotionReduced } from '@/pages/home/is-motion-reduced';
import { getErrorMessage } from '@/shared/api/error-message';
import { useCloseOnEscape } from '@/shared/lib/use-close-on-escape';
import { useFocusTrap } from '@/shared/lib/use-focus-trap';
import { useToast } from '@/shared/ui/toast';

import { GroupList } from './GroupList';
import { usePhotoGroups } from './use-photo-groups';

/** 사진이 커지기 시작한 뒤 탭 바가 선택창으로 바뀔 때까지 */
const OPEN_DELAY_MS = 250;
/** 선택창이 커지고 줄어드는 시간. 아래 `duration-400`과 같아야 다 줄어든 뒤 탭 바로 바뀝니다. */
const RESIZE_MS = 400;
/** 다 커진 선택창의 높이(`h-55.75`). 커지기 전에 사진이 어디까지 커질지 정해야 해서 재지 않고 적습니다. */
const SHEET_HEIGHT_PX = 223;
/** 사진만 커지는 중(`zooming`) → 선택창이 떠 있음(`open`) → 탭 바로 줄어드는 중(`closing`) */
type Phase = 'zooming' | 'open' | 'closing';

/** 단계를 시간에 맞춰 넘깁니다. 선택창이 뜨기 전에 닫으면 줄어들 것이 없어 바로 끝냅니다. */
function useSelectPhase(onClosed: () => void) {
  const [phase, setPhase] = useState<Phase>('zooming');
  const finish = useEffectEvent(onClosed);

  useEffect(() => {
    if (phase === 'open') return;

    const delayMs = phase === 'zooming' ? OPEN_DELAY_MS : RESIZE_MS;
    const timer = setTimeout(
      () => (phase === 'zooming' ? setPhase('open') : finish()),
      isMotionReduced() ? 0 : delayMs,
    );

    return () => clearTimeout(timer);
  }, [phase]);

  return { phase, close: () => (phase === 'zooming' ? onClosed() : setPhase('closing')) };
}

/** 열리면 선택창으로, 사라지면 누른 사진으로 포커스를 옮깁니다. 공통 `useFocusTrap`은 창이 열릴 때 돌아갈 곳을 기억하는데, 그때는 보드가 이미 `inert`라 누른 사진을 알 수 없습니다. */
function useSheetFocus(isOpen: boolean) {
  const sheetRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const previousFocus = document.activeElement;

    return () => {
      if (previousFocus instanceof HTMLElement) {
        queueMicrotask(() => previousFocus.focus({ preventScroll: true }));
      }
    };
  }, []);

  useFocusTrap(isOpen, sheetRef);

  useEffect(() => {
    if (isOpen) sheetRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  return sheetRef;
}

interface GroupSelectProps {
  /** 그룹 둘 이상에 올라갔거나, 다른 그룹에도 올릴 수 있는 내 사진 */
  photo: BoardPhoto;
  /** 처음 그릴 때 다 커진 선택창의 위쪽 끝(뷰포트 기준 px)으로 불립니다. 호출부가 그 위에 사진을 키웁니다. */
  onZoomIn: (sheetTop: number) => void;
  /** 닫히기 시작할 때와 사라질 때 불립니다. 호출부가 사진을 원래 크기로 되돌립니다. */
  onZoomOut: () => void;
  onSelect: (groupId: string) => void;
  /** 넘기면 '그룹 추가' 카드를 보이고, 누르면 불립니다. */
  onAddGroup?: () => void;
  /** 닫는 모션까지 끝나면 불립니다. 호출부가 이 컴포넌트를 치웁니다. */
  onClosed: () => void;
}

interface ZoomOptions extends Pick<GroupSelectProps, 'onZoomIn' | 'onZoomOut'> {
  phase: Phase;
  sheetRef: RefObject<HTMLElement | null>;
}

/** 창이 그려지면 사진을 키우고, 닫히기 시작하거나 갑자기 사라지면 되돌립니다. */
function useZoom({ phase, sheetRef, onZoomIn, onZoomOut }: ZoomOptions) {
  const zoomIn = useEffectEvent(() => {
    const bottom = sheetRef.current?.getBoundingClientRect().bottom ?? 0;
    onZoomIn(bottom - SHEET_HEIGHT_PX);
  });
  const zoomOut = useEffectEvent(onZoomOut);

  useLayoutEffect(() => {
    zoomIn();

    return () => zoomOut();
  }, []);

  useEffect(() => {
    if (phase === 'closing') zoomOut();
  }, [phase]);
}

function useCloseOnError(error: Error | null, close: () => void) {
  const showToast = useToast();
  const failWith = useEffectEvent((reason: Error) => {
    showToast(getErrorMessage(reason), { hasCheck: false });
    close();
  });

  useEffect(() => {
    if (error) failWith(error);
  }, [error]);
}

/** 선택창이 커진 뒤에 나타나는 제목과 그룹 카드 줄 */
function SheetContent({ isShown, children }: { isShown: boolean; children: ReactNode }) {
  return (
    <div
      className={`motion-safe:transition-opacity motion-safe:duration-250 ${isShown ? 'opacity-100' : 'opacity-0'}`}
    >
      <h2
        id="group-select-title"
        className="absolute top-5.5 left-6 text-body-l-semibold text-grey-900"
      >
        어느 그룹에서 볼까요?
      </h2>
      {children}
    </div>
  );
}

/**
 * @description 누른 사진을 어느 그룹에서 볼지 고르는 창
 *
 * @remarks
 * 그려진 동안 열린 것이라, 다른 사진을 고르면 `key`를 바꿔 새로 그려야 합니다. 하단 탭 바(`TabLayout`)와 같은 자리, 같은 모양에서 커지고, 그동안 탭 바는 `data-group-select`를 보고 숨습니다. 그룹을 읽지 못하면 이유를 알리고 닫힙니다.
 * @internal
 * @name GroupSelect
 */
export function GroupSelect({
  photo,
  onZoomIn,
  onZoomOut,
  onSelect,
  onAddGroup,
  onClosed,
}: GroupSelectProps) {
  const { phase, close } = useSelectPhase(onClosed);
  const { groups, error } = usePhotoGroups(photo);
  const isOpen = phase === 'open';
  const sheetRef = useSheetFocus(isOpen);

  useZoom({ phase, sheetRef, onZoomIn, onZoomOut });
  useCloseOnError(error, close);
  useCloseOnEscape(true, close);

  return (
    <>
      <button
        type="button"
        tabIndex={-1}
        aria-label="그룹 고르기 닫기"
        onClick={close}
        className="absolute inset-0 touch-none"
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal
        aria-labelledby="group-select-title"
        tabIndex={-1}
        data-group-select={phase === 'zooming' ? undefined : ''}
        inert={!isOpen}
        className={`fixed inset-x-4 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-20 overflow-hidden rounded-[40px] bg-white ease-[cubic-bezier(0.22,0.8,0.24,1)] outline-none motion-safe:transition-[height,box-shadow] motion-safe:duration-400 ${isOpen ? 'h-55.75 shadow-float' : 'h-18 shadow-400'} ${phase === 'zooming' ? 'invisible' : ''}`}
      >
        <SheetContent isShown={isOpen}>
          <GroupList
            groups={groups}
            placeholderCount={photo.groupCount ?? 0}
            isShown={isOpen}
            onSelect={onSelect}
            onAddGroup={onAddGroup}
          />
        </SheetContent>
      </div>
    </>
  );
}
