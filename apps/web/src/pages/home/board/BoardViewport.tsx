import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';

import { attachBoardGesture } from './board-gesture';

interface BoardViewportProps {
  /** 움직일 프레임 보드. 왼쪽 위를 기준으로 놓입니다. */
  children: ReactNode;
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
export function BoardViewport({ children, canRestoreView = false }: BoardViewportProps) {
  const screenRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [isRestoring] = useState(canRestoreView);

  useLayoutEffect(() => {
    if (!screenRef.current || !boardRef.current) return;

    return attachBoardGesture(screenRef.current, boardRef.current, isRestoring);
  }, [isRestoring]);

  return (
    <div
      ref={screenRef}
      data-intro="board"
      className="group/board absolute inset-0 cursor-grab touch-none overflow-hidden select-none data-dragging:cursor-grabbing"
    >
      <div ref={boardRef} className="absolute top-0 left-0 origin-top-left will-change-transform">
        {children}
      </div>
    </div>
  );
}
