import {
  useEffect,
  useRef,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';

import { LONG_PRESS_DELAY, LONG_PRESS_MOVE_TOLERANCE } from '@/shared/lib/long-press';

/**
 * @description 꾹 누르면 `onLongPress`를 부르는 이벤트 묶음을 돌려줍니다. 부모 요소에 펼쳐 넣습니다.
 *
 * @remarks
 * 스크롤하려고 움직이면 취소합니다. 꾹 누른 뒤 손을 뗄 때 안쪽 버튼의 클릭은 막습니다.
 * Android는 꾹 누르면 `contextmenu`를 먼저 보내고 데스크톱은 오른쪽 클릭이 보내므로, 그때도 같은 동작을 합니다.
 */
export function useLongPress(onLongPress: (element: HTMLElement) => void) {
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const startRef = useRef({ x: 0, y: 0 });
  const isPressedRef = useRef(false);
  useEffect(() => () => clearTimeout(timerRef.current), []);

  const cancel = () => clearTimeout(timerRef.current);

  const press = (element: HTMLElement) => {
    cancel();
    if (isPressedRef.current) return;
    isPressedRef.current = true;
    onLongPress(element);
  };

  return {
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
      const { currentTarget } = event;
      cancel();
      isPressedRef.current = false;
      if (!event.isPrimary || event.button !== 0) return;
      startRef.current = { x: event.clientX, y: event.clientY };
      timerRef.current = setTimeout(() => press(currentTarget), LONG_PRESS_DELAY);
    },
    onPointerMove: (event: ReactPointerEvent<HTMLElement>) => {
      const { x, y } = startRef.current;
      if (Math.hypot(event.clientX - x, event.clientY - y) > LONG_PRESS_MOVE_TOLERANCE) cancel();
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onPointerLeave: cancel,
    onContextMenu: (event: ReactMouseEvent<HTMLElement>) => {
      event.preventDefault();
      press(event.currentTarget);
    },
    onClickCapture: (event: ReactMouseEvent<HTMLElement>) => {
      if (!isPressedRef.current) return;
      isPressedRef.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}
