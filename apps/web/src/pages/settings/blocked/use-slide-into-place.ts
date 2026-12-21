import { useLayoutEffect, useRef } from 'react';

/** 빈자리로 미끄러져 올라오는 시간. 화면 전환과 같은 곡선을 씁니다. */
export const SLIDE_INTO_PLACE_MS = 300;
const SLIDE_EASING = 'cubic-bezier(0.2, 0.8, 0.2, 1)';

/**
 * 목록에서 하나가 빠질 때, 남은 항목이 새 자리로 순간이동하지 않고 미끄러져 가게 합니다.
 *
 * @remarks
 * 빼기 직전에 `capture`로 항목들의 위치를 재 두면, 다시 그려진 뒤 옛 위치에서 새 위치까지 움직입니다.
 * 움직임 줄이기를 켠 기기에서는 움직이지 않습니다.
 * @param items 바뀌면 위치를 다시 비교할 목록
 */
export function useSlideIntoPlace(items: unknown) {
  const elements = useRef(new Map<string, HTMLElement>());
  const capturedTops = useRef<Map<string, number> | null>(null);

  useLayoutEffect(() => {
    const before = capturedTops.current;
    if (!before) return;
    capturedTops.current = null;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    elements.current.forEach((element, id) => {
      const top = before.get(id);
      if (top === undefined) return;
      const distance = top - element.getBoundingClientRect().top;
      if (distance === 0) return;
      element.animate?.([{ translate: `0 ${distance}px` }, { translate: '0 0' }], {
        duration: SLIDE_INTO_PLACE_MS,
        easing: SLIDE_EASING,
      });
    });
  }, [items]);

  /** 항목을 빼기 직전에 부릅니다. */
  const capture = () => {
    capturedTops.current = new Map(
      [...elements.current].map(([id, element]) => [id, element.getBoundingClientRect().top]),
    );
  };

  /** 항목의 `ref`로 넘깁니다. */
  const register = (id: string) => (element: HTMLElement | null) => {
    if (element) elements.current.set(id, element);
    else elements.current.delete(id);
  };

  return { capture, register };
}
