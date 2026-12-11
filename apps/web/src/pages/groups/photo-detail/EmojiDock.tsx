import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';

import { PlusIcon } from '@/shared/icons';

import { GLASS } from './glass';
import { MAX_MY_STICKERS } from './group-photo';
import type { PhotoPoint } from './sticker-placement';

/** 이모티콘 줄의 최근 쓴 이모티콘. 최근 기록이 서버에 생기기 전까지 시안의 6개를 씁니다. */
const RECENT_EMOJIS = ['😍', '😂', '👍', '😮', '🥹', '🔥'];

/** 손가락이 이만큼 움직여야 끌기로 봅니다. 그 전에 떼면 탭입니다. */
const DRAG_START_DISTANCE = 8;

interface DragState {
  emoji: string;
  start: PhotoPoint;
  /** 누른 칸 가운데. 이모티콘 줄 왼쪽 위 기준 */
  origin: PhotoPoint;
  offset: PhotoPoint;
  isDragging: boolean;
}

interface EmojiDockProps {
  /** 가려진 사진이면 '내 이모티콘' 개수를 숨기고, 누른 칸에 흰 테두리만 보입니다. */
  isLocked: boolean;
  /** 숨기기를 켜면 자리는 남긴 채 흐려져 사라집니다. */
  isHidden: boolean;
  myStickerCount: number;
  /** 칸을 탭했을 때 */
  onTap: (emoji: string) => void;
  /** 칸을 끌어다 놓았을 때. 손가락을 뗀 화면 좌표를 넘깁니다. */
  onDrop: (emoji: string, client: PhotoPoint) => void;
  onMore: () => void;
}

/**
 * @description 사진 아래의 이모티콘 줄 (ROM-04b, 04l, 04k, 04j)
 *
 * @remarks
 * 칸을 탭하거나, 8px 넘게 끌어 사진 위에 놓으면 부모에게 알립니다. 끄는 동안 이모티콘이 손가락을 따라옵니다.
 * 마지막으로 누른 칸은 다른 칸을 누를 때까지 선택 표시가 남고, 내 이모티콘이 5개면 줄 전체가 흐려집니다.
 */
export function EmojiDock({
  isLocked,
  isHidden,
  myStickerCount,
  onTap,
  onDrop,
  onMore,
}: EmojiDockProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [drag, setDrag] = useState<DragState | null>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  // 끌다가 같은 칸에 도로 놓으면 따라오는 click은 탭이 아니다.
  // 사진 위에 놓으면 click이 칸으로 오지 않으므로, 다음에 누를 때 끈다.
  const isClickSuppressedRef = useRef(false);
  const isFull = myStickerCount >= MAX_MY_STICKERS;

  const startDrag = (emoji: string, event: ReactPointerEvent<HTMLButtonElement>) => {
    isClickSuppressedRef.current = false;
    const dock = dockRef.current;
    if (isLocked || !dock || !event.isPrimary) return;
    const cell = event.currentTarget.getBoundingClientRect();
    const box = dock.getBoundingClientRect();
    const start = { x: event.clientX, y: event.clientY };
    const origin = {
      x: cell.left + cell.width / 2 - box.left,
      y: cell.top + cell.height / 2 - box.top,
    };
    const pointerId = event.pointerId;
    let isDragging = false;

    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const offset = { x: e.clientX - start.x, y: e.clientY - start.y };
      isDragging ||= Math.hypot(offset.x, offset.y) > DRAG_START_DISTANCE;
      if (isDragging) setDrag({ emoji, start, origin, offset, isDragging });
    };
    const end = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      setDrag(null);
      if (!isDragging || e.type === 'pointercancel') return;
      isClickSuppressedRef.current = true;
      setSelected(emoji);
      onDrop(emoji, { x: e.clientX, y: e.clientY });
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  };

  const tap = (emoji: string) => {
    if (isClickSuppressedRef.current) {
      isClickSuppressedRef.current = false;
      return;
    }
    if (!isLocked) setSelected(emoji);
    onTap(emoji);
  };

  // 잠긴 사진은 누르는 동안 흰 테두리, 열린 사진은 흰 바탕이 깔린다
  const pressed = isLocked
    ? 'active:inset-ring-[1.5px] active:inset-ring-white'
    : 'active:bg-white/12';

  return (
    <div
      inert={isHidden}
      className={`flex flex-col gap-1.5 transition-opacity duration-200 ${isHidden ? 'opacity-0' : ''}`}
    >
      {isLocked ? null : (
        <p className="text-right text-body-s-semibold text-grey-400">
          내 이모티콘 {myStickerCount} / {MAX_MY_STICKERS}
        </p>
      )}
      <div ref={dockRef} className="relative">
        <div
          className={`flex h-15 items-center justify-between rounded-[1.875rem] p-2 ${GLASS} transition-opacity duration-200 ${isFull ? 'opacity-40' : ''}`}
        >
          {RECENT_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              aria-label={`${emoji} 붙이기`}
              onPointerDown={(event) => startDrag(emoji, event)}
              onClick={() => tap(emoji)}
              className={`flex size-11 touch-none items-center justify-center rounded-full text-[28px] select-none ${pressed} ${
                selected === emoji && !isFull && !isLocked
                  ? 'bg-white-opacity-200 inset-ring-2 inset-ring-white-opacity-800'
                  : ''
              }`}
            >
              {emoji}
            </button>
          ))}
          <button
            type="button"
            aria-label="이모티콘 더보기"
            onClick={onMore}
            className={`flex size-11 items-center justify-center rounded-full bg-grey-600 text-white ${isLocked ? pressed : ''}`}
          >
            <PlusIcon />
          </button>
        </div>
        {drag ? (
          <span
            aria-hidden
            style={{
              left: drag.origin.x + drag.offset.x,
              top: drag.origin.y + drag.offset.y,
            }}
            className="pointer-events-none absolute z-20 -translate-1/2 scale-115 text-[40px] leading-none drop-shadow-[0_6px_10px_rgb(0_0_0/0.35)]"
          >
            {drag.emoji}
          </span>
        ) : null}
      </div>
    </div>
  );
}
