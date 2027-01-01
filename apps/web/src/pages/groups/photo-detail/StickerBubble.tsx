import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { Avatar } from '@/shared/ui/avatar';

import type { StickerPress } from './use-sticker-press';

/** 말풍선 위 끝은 이모티콘 가운데에서 이만큼 위입니다. */
const BUBBLE_OFFSET = 70;

/** 말풍선은 화면 양 끝에서 이만큼 안쪽에 둡니다. */
const SCREEN_INSET = 10;

/** 꼬리 폭의 절반 */
const TAIL_HALF = 7;

interface StickerBubbleProps {
  press: StickerPress | null;
  /** `false`가 되면 0.16초 동안 사라집니다. 훑다가 이모티콘을 벗어나면 `press`는 남은 채 `false`가 됩니다. */
  isShown: boolean;
}

/**
 * @description 꾹 누른 이모티콘 위에 뜨는 붙인 사람 말풍선 (ROM-04o, 04o1)
 *
 * @remarks
 * 사진 카드 밖으로 나갈 수 있어 화면에 띄웁니다. 이모티콘 가운데 위에 두되 화면 양 끝 10px 안으로 당기고, 꼬리는 이모티콘을 가리킵니다.
 * 내 이모티콘이면 시간 뒤에 '끌어서 옮기기'를 붙입니다.
 */
export function StickerBubble({ press, isShown }: StickerBubbleProps) {
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [left, setLeft] = useState<number | null>(null);

  // 글 길이로 폭이 정해지므로 그려진 뒤에 재서 화면 안으로 당긴다
  useLayoutEffect(() => {
    const bubble = bubbleRef.current;
    if (!press || !bubble) return;
    const width = bubble.offsetWidth;
    const maxLeft = window.innerWidth - SCREEN_INSET - width;
    setLeft(Math.max(SCREEN_INSET, Math.min(press.center.x - width / 2, maxLeft)));
  }, [press]);

  if (!press) return null;
  const { sticker, center } = press;
  const bubbleLeft = left ?? center.x;

  return createPortal(
    <div
      ref={bubbleRef}
      role="tooltip"
      aria-hidden={!isShown}
      style={{ left: bubbleLeft, top: center.y - BUBBLE_OFFSET }}
      className={`pointer-events-none fixed z-50 flex h-9 items-center gap-2 rounded-full bg-grey-800 py-2 pl-2 whitespace-nowrap shadow-400 transition duration-160 starting:translate-y-1 starting:scale-96 starting:opacity-0 ${
        sticker.isMine ? 'pr-3.5' : 'pr-4'
      } ${isShown ? '' : 'translate-y-1 scale-96 opacity-0'}`}
    >
      <Avatar
        name={sticker.author.name}
        src={sticker.author.avatarUrl}
        className="size-5 text-caption-m-semibold"
      />
      <span className="text-body-s-semibold text-white">{sticker.author.name}</span>
      <span className="text-caption-m-medium text-grey-400">
        {sticker.isMine ? `${sticker.timeText} · 끌어서 옮기기` : sticker.timeText}
      </span>
      <span
        aria-hidden
        style={{ left: center.x - bubbleLeft - TAIL_HALF }}
        className="absolute top-full h-2 w-3.5 bg-grey-800 [clip-path:polygon(0_0,100%_0,50%_100%)]"
      />
    </div>,
    document.body,
  );
}
