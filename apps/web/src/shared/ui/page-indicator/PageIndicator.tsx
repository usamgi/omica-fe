import { useLayoutEffect, useRef } from 'react';

import { getPageDots, type PageDot } from './page-dots';

/** 창이 한 칸 옮겨 갈 때 점 줄이 밀려 있다 들어오는 거리. 보통 점 6px + 간격 6px입니다. */
const DOT_STEP = 12;
const SHIFT_MS = 200;

const DOT_STYLES: Record<PageDot, string> = {
  current: 'h-1.5 w-5 bg-salmon-600',
  normal: 'size-1.5 bg-grey-200',
  small: 'size-1 bg-grey-200',
};

interface PageIndicatorProps {
  /** 페이지 수. 1장 이하면 아무것도 그리지 않습니다. */
  count: number;
  /** 지금 페이지. 0부터 셉니다. */
  current: number;
}

/**
 * 몇 번째 페이지인지 보여 주는 점 줄입니다. 지금 페이지는 Salmon 막대, 나머지는 회색 점입니다.
 *
 * @remarks
 * 페이지가 바뀌면 막대가 옆 점으로 늘어났다 줄어들며 옮겨 갑니다.
 * 6장 이상이면 점 5개만 보이고, 막대가 가운데에 있을 때 넘기면 점 줄 전체가 한 칸 밀렸다 '툭' 제자리로 들어옵니다.
 */
export function PageIndicator({ count, current }: PageIndicatorProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const { start, dots } = getPageDots(count, current);
  const prevStartRef = useRef(start);

  useLayoutEffect(() => {
    const shift = start - prevStartRef.current;
    prevStartRef.current = start;
    if (shift === 0) return;

    // 다음 장이면 오른쪽에서, 이전 장이면 왼쪽에서 들어옵니다. jsdom에는 animate가 없습니다.
    rowRef.current?.animate?.(
      [{ transform: `translateX(${Math.sign(shift) * DOT_STEP}px)` }, { transform: 'none' }],
      { duration: SHIFT_MS, easing: 'ease-out' },
    );
  }, [start]);

  if (count < 2) return null;

  return (
    <div ref={rowRef} aria-hidden className="flex h-1.5 items-center justify-center gap-1.5">
      {dots.map((dot, slot) => (
        <span
          // 칸 순서를 key로 써서, 창이 옮겨 가도 같은 칸의 점이 크기만 바뀌며 이어집니다.
          key={slot}
          className={`rounded-full transition-[width,height,background-color] duration-200 ease-[ease] ${DOT_STYLES[dot]}`}
        />
      ))}
    </div>
  );
}
