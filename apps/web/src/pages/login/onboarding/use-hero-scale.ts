import { useLayoutEffect, useRef, useState } from 'react';

import { fitHeroScale } from './hero-scale';

/**
 * 슬라이드 영역의 높이를 재서, 히어로를 줄일 비율을 돌려줍니다.
 *
 * @remarks
 * `areaRef`는 남는 높이를 다 차지하는 영역, `contentRef`는 그 안의 슬라이드와 페이지 점, `heroRef`는 히어로 한 칸에 붙입니다.
 * 영역의 크기가 바뀔 때마다(화면 회전, 주소창 접힘) 다시 잽니다.
 */
export function useHeroScale() {
  const areaRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const area = areaRef.current;
    const content = contentRef.current;
    const hero = heroRef.current;
    // 테스트 환경(jsdom)에는 ResizeObserver가 없다. 그때는 시안 크기로 둔다
    if (!area || !content || !hero || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      const rest = content.offsetHeight - hero.offsetHeight;
      setScale(fitHeroScale(area.clientHeight, rest));
    });
    observer.observe(area);
    return () => observer.disconnect();
  }, []);

  return { scale, areaRef, contentRef, heroRef };
}
