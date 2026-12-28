import { APP_SPLASH_USER_AGENT } from '@mission/shared';
import { useEffect, type CSSProperties } from 'react';
import { useNavigate } from 'react-router';

import { startScreenTransition } from '@/shared/hooks/use-transition-navigate';
import { OmicaWordmarkIcon } from '@/shared/icons';
import { isInApp } from '@/shared/lib/app-env';

import { resolveStartPath } from './start-path';

/** 모션 시안(Figma 07 Motion System · Splash)의 길이. 내 정보 조회가 더 늦으면 모션이 끝난 뒤 그 응답까지 기다린다 */
export const SPLASH_DURATION_MS = 3400;
/** 끝에서 다음 화면으로 넘어가며 흐려지는 시간. `effects.css`의 `fade` 화면 전환과 같다 */
export const SPLASH_FADE_MS = 400;

/**
 * 마크를 이루는 타일 4장. 가운데를 향한 모서리만 크게 둥글린다.
 * `x`, `y`는 가운데에서 본 방향이고, 모션이 이 방향을 따라 꽃잎을 모았다가 제자리로 보낸다.
 */
const PETALS = [
  { x: -1, y: -1, radius: '25% 25% 50% 25%' },
  { x: 1, y: -1, radius: '25% 25% 25% 50%' },
  { x: -1, y: 1, radius: '25% 50% 25% 25%' },
  { x: 1, y: 1, radius: '50% 25% 25% 25%' },
] as const;

/** 마크 가운데가 놓이는 높이. 시안의 마지막 프레임과 같고, 셔터도 이 점을 중심으로 열리고 닫힌다 */
const MARK_CENTER_Y = '44.2%';

/** 로고가 있는 첫 화면을 띄우는 이전 앱인지. 모션까지 보이면 로고가 두 번 나옵니다. */
function hasLogoSplash(userAgent: string) {
  return isInApp(userAgent) && !userAgent.includes(APP_SPLASH_USER_AGENT);
}

/**
 * @description 앱을 켜거나 브라우저로 처음 들어오면 보이는 스플래시. 그동안 내 정보를 조회해 로그인 상태에 맞는 화면(`resolveStartPath`)으로 보냅니다. 로고를 이미 보여 준 이전 앱에서는 조회가 끝나는 대로 보냅니다.
 *
 * @remarks
 * 앱 실행 = 셔터 한 번. 흐린 보케가 초점을 잡고, 셔터가 닫혔다 열리며 마크와 글자가 나타납니다. 값은 `styles/tokens/effects.css`의 `splash-*` 키프레임에 있습니다.
 * 움직임 줄이기를 켠 기기에서는 마지막 화면을 그대로 보여 줍니다. 배경과 글자 색은 시안의 브랜드 값이라 토큰에 없습니다.
 * @name SplashPage
 */
export function SplashPage() {
  const navigate = useNavigate();
  const skipsMotion = hasLogoSplash(navigator.userAgent);

  useEffect(() => {
    let isCancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // 마지막 화면을 잠시 보여 준 뒤 흐려지기 시작해, 3.4초에 다음 화면만 남게 한다
    const motionEnd = new Promise<void>((resolve) => {
      timer = setTimeout(resolve, skipsMotion ? 0 : SPLASH_DURATION_MS - SPLASH_FADE_MS);
    });

    void Promise.all([resolveStartPath(), motionEnd]).then(([path]) => {
      if (isCancelled) return;
      const go = () => void navigate(path, { replace: true });
      if (skipsMotion) go();
      else startScreenTransition('fade', go);
    });

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [skipsMotion, navigate]);

  if (skipsMotion) return null;

  return (
    <main className="relative h-full overflow-hidden bg-[#f5f5f4]">
      <h1
        className="absolute left-1/2 flex -translate-x-1/2 flex-col items-center gap-6.75"
        style={{ top: `calc(${MARK_CENTER_Y} - 49px)` }}
      >
        <span role="img" aria-label="Omica" className="grid size-24.5 grid-cols-2 gap-0.5">
          {PETALS.map(({ x, y, radius }) => (
            <span
              key={`${x}${y}`}
              className="animate-splash-petal bg-salmon-600 motion-reduce:animate-none"
              style={{ '--petal-x': x, '--petal-y': y, borderRadius: radius } as CSSProperties}
            />
          ))}
        </span>
        <span className="flex animate-splash-wordmark flex-col items-center gap-3.5 motion-reduce:animate-none">
          <OmicaWordmarkIcon className="h-[22.4px] w-auto fill-[#1f2226]" />
          <span className="text-[14px] leading-4.5 text-[#8c8e92]">오늘의 미션 카메라</span>
        </span>
      </h1>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 animate-splash-shutter bg-salmon-600 motion-reduce:hidden"
        style={{
          maskImage: `radial-gradient(circle farthest-corner at 50% ${MARK_CENTER_Y}, transparent var(--splash-aperture), #000 calc(var(--splash-aperture) + 0.2%))`,
        }}
      />
    </main>
  );
}
