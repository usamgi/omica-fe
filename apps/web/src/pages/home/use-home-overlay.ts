import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

import {
  type ScreenDirection,
  startScreenTransition,
} from '@/shared/hooks/use-transition-navigate';

/** 홈 위에 뜨는 창. 한 번에 하나만 뜹니다. */
type HomeOverlay = { kind: 'add-room' } | { kind: 'group-select'; photoId: string };

function readOverlay(state: unknown): HomeOverlay | null {
  return (state as { homeOverlay?: HomeOverlay } | null)?.homeOverlay ?? null;
}

/** 창을 띄운 채 `leave` 없이 홈을 떠났다 돌아왔으면(위쪽 알림 버튼, 새로고침), 그 창은 다시 띄우지 않고 기록을 창 아래의 홈으로 되돌립니다. 돌아온 창의 `key`를 돌려줍니다. */
function useStaleOverlayKey(goBack: () => void) {
  const { key, state } = useLocation();
  const [staleKey] = useState(() => (readOverlay(state) ? key : null));
  const isCleanedRef = useRef(false);
  const clean = useEffectEvent(goBack);

  useEffect(() => {
    if (staleKey === null || isCleanedRef.current) return;

    isCleanedRef.current = true;
    clean();
  }, [staleKey]);

  return staleKey;
}

/**
 * @description 홈 위에 뜨는 창을 방문 기록에 한 칸으로 쌓아, 뒤로 가기를 누르면 화면이 넘어가지 않고 창만 닫히게 합니다.
 *
 * @remarks
 * 창에서 다른 화면으로 갈 때는 `leave`를 써서 창의 기록을 갈 화면으로 바꿔 끼웁니다. 다른 길로 떠났다 돌아오면 창을 띄우지 않고 기록을 정리합니다. 기록은 조금 뒤에 바뀌므로 그 전에 다시 부른 `open`과 `close`는 무시합니다.
 * @returns 떠 있는 창 `overlay`, 띄우는 `open`, 닫는 `close`, 다른 화면으로 가는 `leave`
 * @internal
 */
export function useHomeOverlay() {
  const { key, pathname, search, state } = useLocation();
  const navigate = useNavigate();
  const isChangingRef = useRef(false);

  useEffect(() => {
    isChangingRef.current = false;
  }, [key]);

  const changeOnce = (change: () => void) => {
    if (isChangingRef.current) return;

    isChangingRef.current = true;
    change();
  };

  const goBackOnce = () => changeOnce(() => void navigate(-1));
  const staleKey = useStaleOverlayKey(goBackOnce);
  const overlay = key === staleKey ? null : readOverlay(state);

  return {
    overlay,
    open: (homeOverlay: HomeOverlay) =>
      changeOnce(() => void navigate(`${pathname}${search}`, { state: { homeOverlay } })),
    close: () => {
      if (overlay) goBackOnce();
    },
    leave: (path: string, direction: ScreenDirection = 'forward') =>
      startScreenTransition(direction, () => void navigate(path, { replace: overlay !== null })),
  };
}

/** `useHomeOverlay`가 돌려주는 값. 창을 띄우거나 창에서 다른 화면으로 가는 곳에 넘깁니다. */
export type HomeOverlayControl = ReturnType<typeof useHomeOverlay>;
