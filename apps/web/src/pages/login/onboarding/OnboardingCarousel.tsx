import { useEffect, useRef, useState, type ReactNode } from 'react';

import { PageIndicator } from '@/shared/ui/page-indicator';

import { HERO_HEIGHT } from './hero-scale';
import { FriendsHero, MyPhotoHero, WordHero } from './heroes';
import { nextSlideIndex, slideIndexFromScroll } from './slide-index';
import { useHeroScale } from './use-hero-scale';

/** 시안 명세: 4초마다 다음 슬라이드로 넘어간다 */
export const AUTO_SLIDE_MS = 4000;

const SLIDES: { hero: ReactNode; title: string; description: string }[] = [
  {
    hero: <WordHero />,
    title: '매일 새로운 미션',
    description: '매일 오늘의 미션 키워드가 주어져요',
  },
  {
    hero: <MyPhotoHero />,
    title: '나만의 시선으로',
    description: '미션 키워드에 맞춰 사진을 찍어 올려요',
  },
  {
    hero: <FriendsHero />,
    title: '친구들의 하루까지',
    description: '내 사진을 올리면 친구들의 사진을 볼 수 있어요',
  },
];

/**
 * @description 로그인 화면의 서비스 소개 슬라이드
 *
 * @remarks
 * 좌우 스와이프는 브라우저의 가로 스크롤과 scroll-snap에 맡긴다. 슬라이드가 바뀌면 자동 넘김 시간을 다시 잰다.
 * 받은 높이에 다 들어가지 않으면 히어로(그림)만 줄여, 제목과 설명이 아래 로그인 버튼에 가리지 않게 한다.
 * @name OnboardingCarousel
 */
export function OnboardingCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const { scale, areaRef, contentRef, heroRef } = useHeroScale();

  useEffect(() => {
    const timer = setTimeout(() => {
      const track = trackRef.current;
      if (!track) return;

      const next = nextSlideIndex(index, SLIDES.length);
      track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' });
    }, AUTO_SLIDE_MS);
    return () => clearTimeout(timer);
  }, [index]);

  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;

    setIndex(slideIndexFromScroll(track.scrollLeft, track.clientWidth, SLIDES.length));
  }

  return (
    <section
      ref={areaRef}
      aria-roledescription="carousel"
      aria-label="서비스 소개"
      className="flex h-full flex-col justify-center-safe"
    >
      <div ref={contentRef} className="flex flex-col gap-6">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto [&::-webkit-scrollbar]:hidden"
        >
          {SLIDES.map((slide, i) => (
            <div
              key={slide.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${SLIDES.length}`}
              className="flex w-full shrink-0 snap-center flex-col items-center gap-6 overflow-hidden"
            >
              <div
                ref={i === 0 ? heroRef : undefined}
                className="relative w-full shrink-0"
                style={{ height: HERO_HEIGHT * scale }}
              >
                <div
                  className="absolute top-0 left-1/2 h-95 w-100.5 origin-top -translate-x-1/2"
                  style={{ scale }}
                >
                  {slide.hero}
                </div>
              </div>
              <div className="flex w-full flex-col gap-2.75 text-center">
                <h2 className="text-heading-h1 text-grey-900">{slide.title}</h2>
                <p className="text-body-s-medium text-grey-500">{slide.description}</p>
              </div>
            </div>
          ))}
        </div>
        <PageIndicator count={SLIDES.length} current={index} />
      </div>
    </section>
  );
}
