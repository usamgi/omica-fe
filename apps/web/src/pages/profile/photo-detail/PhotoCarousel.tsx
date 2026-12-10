import { useState, type KeyboardEvent, type PointerEvent } from 'react';

import type { DetailPhoto } from '@/pages/profile/profile-types';
import { MoreIcon } from '@/shared/icons';
import { CaptionChip } from '@/shared/ui/caption-chip';

import { dragOffset, settleIndex } from './swipe';

interface PhotoCarouselProps {
  photos: DetailPhoto[];
  /** 지금 보이는 사진. 0부터 셉니다. */
  index: number;
  /** 넘어갈 사진이 정해지면 불립니다. 손을 떼는 순간이라 사진이 미끄러지기 전에 불립니다. */
  onIndexChange: (index: number) => void;
  onMore: () => void;
}

/**
 * 하루치 사진을 좌우로 밀어 넘기는 카드 줄입니다.
 *
 * @remarks
 * 멈춰 있을 때는 지금 사진만 보이고, 미는 동안 지금 카드와 옆 카드가 16px 간격으로 손가락을 따라옵니다.
 * 키보드 좌우 화살표로도 넘깁니다.
 */
export function PhotoCarousel({ photos, index, onIndexChange, onMore }: PhotoCarouselProps) {
  /** 누른 곳의 x 좌표. 누르고 있지 않으면 `null`입니다. */
  const [startX, setStartX] = useState<number | null>(null);
  const [dx, setDx] = useState(0);
  const count = photos.length;
  const isDragging = startX !== null;

  const handlePointerDown = (event: PointerEvent) => {
    setStartX(event.clientX);
    setDx(0);
  };

  const handlePointerMove = (event: PointerEvent) => {
    if (startX === null) return;
    setDx(event.clientX - startX);
  };

  const finishDrag = (shouldSettle: boolean) => {
    if (startX === null) return;
    setStartX(null);
    const next = shouldSettle ? settleIndex(dx, index, count) : index;
    setDx(0);
    if (next !== index) onIndexChange(next);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight' && index < count - 1) onIndexChange(index + 1);
    if (event.key === 'ArrowLeft' && index > 0) onIndexChange(index - 1);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="사진"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={() => finishDrag(true)}
      onPointerLeave={() => finishDrag(true)}
      // 세로 스크롤로 넘어가면 브라우저가 포인터를 가져가므로 제자리로 돌립니다.
      onPointerCancel={() => finishDrag(false)}
      className="touch-pan-y overflow-hidden outline-none select-none"
    >
      <ul
        className={`flex gap-4 px-4 ${isDragging ? '' : 'transition-transform duration-320 ease-[cubic-bezier(.2,.8,.2,1)]'}`}
        // 한 칸은 카드 폭 + 간격 16px = 줄 폭 - 좌우 여백 32px + 16px
        style={{
          transform: `translateX(calc(${-index} * (100% - 1rem) + ${dragOffset(dx, index, count)}px))`,
        }}
      >
        {photos.map((photo, i) => (
          <li
            key={photo.id}
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${count}`}
            // 옆 카드는 보이지 않으므로 포커스도 낭독도 막습니다.
            inert={i !== index}
            aria-hidden={i !== index}
            className="relative aspect-3/4 w-full shrink-0 overflow-hidden rounded-[2.5rem] bg-grey-1000"
          >
            <img src={photo.url} alt="" draggable={false} className="size-full object-cover" />
            <button
              type="button"
              aria-label="사진 메뉴"
              onClick={onMore}
              className="absolute top-6 right-4 size-6 text-white-opacity-900"
            >
              <MoreIcon />
            </button>
            <div className="absolute inset-x-px bottom-5 flex justify-center">
              <CaptionChip caption={photo.caption} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
