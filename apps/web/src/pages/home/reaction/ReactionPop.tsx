import { useLayoutEffect, useRef } from 'react';

import { REACT_CONFIG } from './react-config';
import type { ActivePop } from './reaction-loop';
import { commentLabel } from './reaction-rules';

/** 프레임 보드의 다른 튀는 모션(`--ease-pop`)과 같은 곡선입니다. Web Animations에 넘겨야 해서 CSS 토큰을 읽지 않고 적습니다. */
const EASE_POP = 'cubic-bezier(0.34, 1.56, 0.64, 1)';
/** 아주 작게 시작해 짧게 튀며 커져야 "뿅" 하고 나타나 보입니다. */
const ENTER_MS = 350;
const ENTER_FROM_SCALE = 0.2;
/** 사라질 때는 조금만 줄여, 나타날 때보다 조용히 물러나게 합니다. */
const LEAVE_TO_SCALE = 0.6;

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

function animate(
  element: HTMLElement | null,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
) {
  if (!element || typeof element.animate !== 'function') return;

  element.animate(keyframes, { fill: 'both', ...options });
}

function enterFrames(): Keyframe[] {
  if (prefersReducedMotion()) return [{ opacity: 0 }, { opacity: 1 }];

  return [
    { opacity: 0, transform: `scale(${ENTER_FROM_SCALE})` },
    { opacity: 1, transform: 'scale(1)' },
  ];
}

function leaveFrames(): Keyframe[] {
  if (prefersReducedMotion()) return [{ opacity: 1 }, { opacity: 0 }];

  return [
    { opacity: 1, transform: 'scale(1)' },
    { opacity: 0, transform: `scale(${LEAVE_TO_SCALE})` },
  ];
}

interface ReactionPopProps {
  pop: ActivePop;
  /** 누르면 불립니다. 이 반응이 달린 사진으로 이동하는 일은 호출부가 합니다. */
  onOpen: () => void;
}

/**
 * @description 프레임 보드 위로 튀어나와 잠깐 보이다 사라지는 이모지나 한마디 하나
 *
 * @remarks
 * 자리와 크기는 프레임 보드의 시안 px라 끌고 확대하면 함께 움직입니다. 잠깐 떴다 사라지는 장식이라 스크린 리더와 Tab에서는 빼고, 같은 사진은 카드 버튼으로 엽니다.
 * @internal
 * @name ReactionPop
 */
export function ReactionPop({ pop, onOpen }: ReactionPopProps) {
  const ref = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    animate(ref.current, enterFrames(), { duration: ENTER_MS, easing: EASE_POP });
  }, []);

  useLayoutEffect(() => {
    if (pop.isLeaving) animate(ref.current, leaveFrames(), { duration: REACT_CONFIG.fadeMs });
  }, [pop.isLeaving]);

  const isEmoji = pop.reaction.kind === 'emoji';

  return (
    <button
      ref={ref}
      type="button"
      tabIndex={-1}
      aria-hidden
      onClick={onOpen}
      className={`pointer-events-auto absolute flex cursor-pointer items-center justify-center whitespace-nowrap ${isEmoji ? 'leading-none' : 'rounded-full bg-white px-3 text-body-s-semibold text-grey-900 shadow-400'}`}
      style={{
        left: pop.x,
        top: pop.y,
        width: pop.width,
        height: pop.height,
        fontSize: isEmoji ? pop.height : undefined,
      }}
    >
      {pop.reaction.kind === 'emoji' ? pop.reaction.emoji : commentLabel(pop.reaction.text)}
    </button>
  );
}
