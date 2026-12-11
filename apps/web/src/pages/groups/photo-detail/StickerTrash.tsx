import type { Ref } from 'react';

import { TrashIcon } from '@/shared/icons';

import type { TrashNearness } from './trash-zone';

/** 가까워질수록 바탕 흰색이 14%에서 100%로 짙어집니다. */
const MIN_WHITE = 0.14;

/** 휴지통 위에 올라가면 112%로 커집니다. */
const MAX_GROW = 0.12;

interface StickerTrashProps {
  /** 휴지통 가운데 자리. 끄는 손가락과의 거리를 잴 때 씁니다. */
  ref: Ref<HTMLDivElement>;
  nearness: TrashNearness;
}

/**
 * @description 내 이모티콘을 끄는 동안 이모티콘 줄과 입력 줄 위에 뜨는 휴지통 (ROM-04c, 04c1)
 *
 * @remarks
 * 0.2초 동안 70%에서 커지며 나타나고, 끄는 동안 1.6초마다 위아래로 떠다니며 살짝 커졌다 줄어듭니다. 손가락이 가까워질수록 바탕이 흰색으로 짙어지고 커지며, 위에 올라가면 아이콘이 어두워집니다.
 * 부모의 아래 끝에서 54px 위가 휴지통 가운데입니다.
 */
export function StickerTrash({ ref, nearness }: StickerTrashProps) {
  const { progress, isOver } = nearness;

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute bottom-13.5 left-1/2 size-0 transition duration-200 starting:scale-70 starting:opacity-0"
    >
      {/* 눈에 잘 띄게 지울 곳 표시와 휴지통이 함께 떠다닌다 */}
      <span className="absolute animate-trash-float motion-reduce:animate-none">
        <span className="absolute size-25 -translate-1/2 rounded-full bg-white-opacity-100" />
        <span
          style={{ scale: 1 + MAX_GROW * progress }}
          className="absolute flex size-16 -translate-1/2 items-center justify-center overflow-hidden rounded-full bg-grey-600 shadow-400 transition-[scale] duration-200"
        >
          <span
            style={{ opacity: MIN_WHITE + (1 - MIN_WHITE) * progress }}
            className="absolute inset-0 bg-white transition-opacity duration-150"
          />
          <TrashIcon
            className={`relative size-7 transition-colors duration-150 ${isOver ? 'text-grey-900' : 'text-white'}`}
          />
          {/* 흰 바탕에 가리지 않게 테두리를 맨 위에 그린다 */}
          <span className="absolute inset-0 rounded-full inset-ring inset-ring-white-opacity-100" />
        </span>
      </span>
      <span className="absolute top-15 -translate-x-1/2 text-body-s-semibold whitespace-nowrap text-white">
        놓으면 지워져요
      </span>
    </div>
  );
}
