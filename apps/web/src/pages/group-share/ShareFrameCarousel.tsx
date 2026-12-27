import { useRef, type Ref } from 'react';

import { PageIndicator } from '@/shared/ui/page-indicator';

import { BasicFrame } from './frames/BasicFrame';
import { SnowmanFrame } from './frames/SnowmanFrame';
import { WindowFrame } from './frames/WindowFrame';
import type { ShareFrameProps } from './share-card';

const FRAMES = [
  { name: '기본', Frame: BasicFrame },
  { name: '눈사람', Frame: SnowmanFrame },
  { name: '창문', Frame: WindowFrame },
];

interface ShareFrameCarouselProps {
  content: ShareFrameProps;
  /** 지금 보이는 프레임. 0부터 셉니다. */
  index: number;
  /** 미는 도중 더 많이 보이는 프레임이 바뀌면 불립니다. */
  onIndexChange: (index: number) => void;
  /** 지금 보이는 프레임 요소. 이미지로 만들 때 쓰므로 화면에만 있는 그림자는 들어 있지 않습니다. */
  frameRef: Ref<HTMLDivElement>;
}

/**
 * @description 공유 프레임 3종을 좌우로 밀어 고르는 줄과 몇 번째인지 보여 주는 점
 *
 * @remarks 프레임마다 따로 세로로 스크롤되고, 다른 프레임으로 넘어가면 나머지는 맨 위로 돌아갑니다. 아래쪽은 화면 맨 아래에 겹쳐 놓는 `BottomCta` 높이만큼 비웁니다.
 */
export function ShareFrameCarousel({
  content,
  index,
  onIndexChange,
  frameRef,
}: ShareFrameCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;

    const position = track.scrollLeft / track.clientWidth;
    const next = Math.min(Math.max(Math.round(position), 0), FRAMES.length - 1);
    if (next !== index) onIndexChange(next);

    // 미는 도중에 되돌리면 아직 보이는 프레임이 튀므로 한 장에 멈췄을 때만 되돌립니다.
    const isSettled = Math.abs(position - next) * track.clientWidth < 1;
    if (!isSettled) return;
    [...track.children].forEach((slide, i) => {
      if (i !== next) slide.scrollTop = 0;
    });
  };

  return (
    <>
      <div className="py-2.25">
        <PageIndicator count={FRAMES.length} current={index} />
      </div>
      <div
        ref={trackRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="공유 프레임"
        tabIndex={0}
        onScroll={handleScroll}
        className="flex min-h-0 flex-1 snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overflow-y-hidden outline-none [&::-webkit-scrollbar]:hidden"
      >
        {FRAMES.map(({ name, Frame }, i) => (
          <div
            key={name}
            role="group"
            aria-roledescription="slide"
            aria-label={`${name} 프레임, ${i + 1} / ${FRAMES.length}`}
            className="grid h-full w-full shrink-0 snap-center snap-always [scrollbar-width:none] content-start justify-center-safe overflow-x-hidden overflow-y-auto pt-3 pb-[calc(5.75rem+env(safe-area-inset-bottom))] [&::-webkit-scrollbar]:hidden"
          >
            <div className="w-84.5 shadow-600">
              <div ref={i === index ? frameRef : undefined}>
                <Frame {...content} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
