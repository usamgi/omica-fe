import { useState } from 'react';

import { PlusIcon } from '@/shared/icons';

import { RECENT_EMOJIS } from './emoji-catalog';
import { EmojiDragGhost } from './EmojiDragGhost';
import { GLASS } from './glass';
import { MAX_MY_STICKERS } from './group-photo';
import type { PhotoPoint } from './sticker-placement';
import { useEmojiDrag, type CanStartDrag } from './use-emoji-drag';

/** 아무 방향으로 8px 넘게 움직이면 끌기입니다. 그 전에 떼면 탭입니다 (ROM-04b). */
const canStartDrag: CanStartDrag = ({ offset }) => Math.hypot(offset.x, offset.y) > 8;

interface EmojiDockProps {
  /** 가려진 사진이면 '내 이모티콘' 개수를 숨기고, 누른 칸에 흰 테두리만 보입니다. */
  isLocked: boolean;
  /** 숨기기를 켜면 자리는 남긴 채 흐려져 사라집니다. */
  isHidden: boolean;
  /** 더보기 시트가 열려 있으면 '내 이모티콘' 글만 사라집니다 (ROM-04e). */
  isCountHidden: boolean;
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
  isCountHidden,
  myStickerCount,
  onTap,
  onDrop,
  onMore,
}: EmojiDockProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const { drag, startDrag, consumeClick } = useEmojiDrag({
    onDrop: (emoji, point) => {
      setSelected(emoji);
      onDrop(emoji, point);
    },
  });
  const isFull = myStickerCount >= MAX_MY_STICKERS;

  const tap = (emoji: string) => {
    if (consumeClick()) return;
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
        <p
          className={`text-right text-body-s-semibold text-grey-400 transition-opacity duration-200 ${isCountHidden ? 'opacity-0' : ''}`}
        >
          내 이모티콘 {myStickerCount} / {MAX_MY_STICKERS}
        </p>
      )}
      <div
        className={`pointer-events-auto flex h-15 items-center justify-between rounded-[1.875rem] p-2 ${GLASS} transition-opacity duration-200 ${isFull ? 'opacity-40' : ''}`}
      >
        {RECENT_EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            aria-label={`${emoji} 붙이기`}
            onPointerDown={(event) => {
              if (!isLocked) startDrag(emoji, event, canStartDrag);
            }}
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
      <EmojiDragGhost drag={drag} />
    </div>
  );
}
