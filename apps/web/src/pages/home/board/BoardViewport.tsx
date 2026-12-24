import { type ReactNode, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';

import { attachBoardGesture } from './board-gesture';
import { BoardEdgeFade } from './BoardEdgeFade';
import type { BoardRange } from './board-layout';

interface BoardViewportProps {
  /** 움직일 프레임 보드. 왼쪽 위를 기준으로 놓입니다. */
  children: ReactNode;
  /** 지금 그리는 고리. 이동 한계와 가장 작은 배율이 따라가고, 고리가 늘면 새 사진 쪽을 보여 줍니다. */
  range: BoardRange;
  /** 끌거나 두 손가락으로 확대하기 시작하면 `true`로, 손가락을 다 떼면 `false`로 불립니다. 짧게 끌어도 0.4초는 `true`로 둡니다. 탭과 휠 확대에는 불리지 않습니다. */
  onPanningChange?: (isPanning: boolean) => void;
  /**
   * @description `true`면 이 화면을 마지막으로 떠날 때의 자리와 배율로 시작합니다. 처음 그릴 때만 읽습니다.
   * @default false
   */
  canRestoreView?: boolean;
}

/**
 * @description 프레임 보드를 끌고 확대하는 화면
 *
 * @remarks
 * 처음에는 1배로 내 칸을 화면 가운데(위의 단어 카드만큼 조금 아래)에 둡니다. 끌다가 놓으면 칸의 클릭이 일어나지 않습니다. 배율이 작아지면 안쪽의 `group-data-zoomed-out/board:` 클래스가 켜집니다.
 * @internal
 * @name BoardViewport
 */
export function BoardViewport({
  children,
  range,
  onPanningChange,
  canRestoreView = false,
}: BoardViewportProps) {
  const screenRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const gestureRef = useRef<ReturnType<typeof attachBoardGesture>>(null);
  const [isRestoring] = useState(canRestoreView);
  const { radius, isInviteOnly, lastSide } = range;
  const readRange = useEffectEvent(() => range);
  const notifyPanning = useEffectEvent((isPanning: boolean) => onPanningChange?.(isPanning));

  useLayoutEffect(() => {
    if (!screenRef.current || !boardRef.current) return;

    const gesture = attachBoardGesture(screenRef.current, boardRef.current, {
      canRestoreView: isRestoring,
      range: readRange(),
      onPanningChange: (isPanning) => notifyPanning(isPanning),
    });
    gestureRef.current = gesture;

    return gesture.detach;
  }, [isRestoring]);

  useLayoutEffect(() => {
    gestureRef.current?.changeRange({ radius, isInviteOnly, lastSide });
  }, [radius, isInviteOnly, lastSide]);

  return (
    <div
      ref={screenRef}
      data-intro="board"
      className="group/board absolute inset-0 cursor-grab touch-none overflow-hidden select-none data-dragging:cursor-grabbing"
    >
      <div ref={boardRef} className="absolute top-0 left-0 origin-top-left will-change-transform">
        {children}
      </div>
      <BoardEdgeFade />
    </div>
  );
}
