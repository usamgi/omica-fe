const FOLD = {
  contentFadeMs: 120,
  shrinkMs: 340,
  shrinkEasing: 'cubic-bezier(0.6, 0, 0.8, 0.3)',
  chipPopMs: 300,
  switchInMs: 320,
  switchInDelayMs: 40,
  switchOutMs: 140,
  switchPopMs: 400,
  switchPopDelayMs: 60,
  pressPopMs: 260,
  growMs: 420,
  growEasing: 'cubic-bezier(0.34, 1.32, 0.5, 1)',
  contentRiseMs: 180,
  contentRisePx: 4,
} as const;

/** `TodayWord`의 카드(`rounded-3xl`)와 칩(높이 40의 `rounded-full`) 모서리와 같아야 합니다. 다르면 모션 끝에서 모서리가 튑니다. */
const CARD_RADIUS_PX = 24;
const CHIP_RADIUS_PX = 20;

/**
 * @description 모션을 틀 수 있는지 알려 줍니다.
 *
 * @remarks
 * 움직임 줄이기를 켠 사용자와 Web Animations API가 없는 환경에서는 `false`입니다. 호출부는 모션 없이 상태만 바꿉니다.
 * @internal
 */
export function canPlayFoldMotion(element: HTMLElement) {
  if (typeof element.animate !== 'function') return false;

  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function chipKeyframes(card: HTMLElement, chip: HTMLElement): Keyframe {
  const from = card.getBoundingClientRect();
  const to = chip.getBoundingClientRect();
  const scaleX = to.width / from.width;
  const scaleY = to.height / from.height;

  return {
    transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${scaleX}, ${scaleY})`,
    borderRadius: `${CHIP_RADIUS_PX / scaleX}px / ${CHIP_RADIUS_PX / scaleY}px`,
  };
}

const CARD_KEYFRAME: Keyframe = { transform: 'none', borderRadius: `${CARD_RADIUS_PX}px` };

const CHIP_POP_KEYFRAMES: Keyframe[] = [
  { transform: 'scale(0.82)' },
  { transform: 'scale(1.06)', offset: 0.6 },
  { transform: 'scale(1)' },
];

const SWITCH_IN_KEYFRAMES: Keyframe[] = [
  { transform: 'scale(0.6)', opacity: 0 },
  { transform: 'scale(1.05)', opacity: 1, offset: 0.6 },
  { transform: 'scale(1)' },
];

const SWITCH_OUT_KEYFRAMES: Keyframe[] = [
  { transform: 'none', opacity: 1 },
  { transform: 'scale(0.92)', opacity: 0 },
];

const SWITCH_POP_KEYFRAMES: Keyframe[] = [
  { transform: 'translateY(6px) scale(0.62)', opacity: 0 },
  { transform: 'scale(1.09)', opacity: 1, offset: 0.54 },
  { transform: 'scale(0.98)', offset: 0.78 },
  { transform: 'none', opacity: 1 },
];

const PRESS_POP_KEYFRAMES: Keyframe[] = [
  { transform: 'scale(0.84)' },
  { transform: 'scale(1.12)', offset: 0.55 },
  { transform: 'scale(1)' },
];

interface FoldTargets {
  /** 흰 카드. `transform-origin`이 왼쪽 위여야 합니다. */
  card: HTMLElement;
  /** 카드 안의 내용 */
  content: HTMLElement;
  /** 접힌 뒤 보일 단어 칩 */
  chip: HTMLElement;
  /** 카드 아래의 펼친 전환 버튼 */
  wideSwitch: HTMLElement;
}

/**
 * @description 카드를 단어 칩 자리로 줄이고, 카드 아래의 전환 버튼은 작아지며 사라집니다.
 *
 * @returns 줄어드는 모션이 끝나면 풀리는 약속. 돌려받은 함수로 카드와 전환 버튼을 원래 모양으로 되돌립니다.
 * @internal
 */
export async function playFold({ card, content, chip, wideSwitch }: FoldTargets) {
  const fade = content.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: FOLD.contentFadeMs,
    fill: 'forwards',
  });
  const switchOut = wideSwitch.animate(SWITCH_OUT_KEYFRAMES, {
    duration: FOLD.switchOutMs,
    easing: 'ease-in',
    fill: 'forwards',
  });
  const shrink = card.animate([CARD_KEYFRAME, chipKeyframes(card, chip)], {
    duration: FOLD.shrinkMs,
    easing: FOLD.shrinkEasing,
    fill: 'forwards',
  });

  await shrink.finished;

  return () => {
    fade.cancel();
    switchOut.cancel();
    shrink.cancel();
  };
}

/**
 * @description 접힌 직후 단어 칩과 작은 전환 버튼이 살짝 튀며 나타납니다.
 *
 * @returns 단어 칩이 제 크기로 돌아오면 풀리는 약속. 그 전에 칩 크기를 재면 튀는 중의 크기가 나옵니다.
 * @internal
 */
export async function playChipPop(chip: HTMLElement, compactSwitch: HTMLElement) {
  const pop = chip.animate(CHIP_POP_KEYFRAMES, { duration: FOLD.chipPopMs, easing: 'ease-out' });
  compactSwitch.animate(SWITCH_IN_KEYFRAMES, {
    duration: FOLD.switchInMs,
    delay: FOLD.switchInDelayMs,
    easing: 'ease-out',
    fill: 'backwards',
  });

  await pop.finished;
}

/**
 * @description 단어 칩 자리에서 카드로 커지고, 카드 아래의 전환 버튼이 튀어나옵니다.
 *
 * @returns 모션이 끝나면 풀리는 약속
 * @internal
 */
export async function playUnfold({ card, content, chip, wideSwitch }: FoldTargets) {
  wideSwitch.animate(SWITCH_POP_KEYFRAMES, {
    duration: FOLD.switchPopMs,
    delay: FOLD.switchPopDelayMs,
    easing: 'ease-out',
    fill: 'backwards',
  });
  const grow = card.animate([chipKeyframes(card, chip), CARD_KEYFRAME], {
    duration: FOLD.growMs,
    easing: FOLD.growEasing,
  });
  content.animate(
    [
      { opacity: 0, transform: `translateY(${FOLD.contentRisePx}px)` },
      { opacity: 1, transform: 'none' },
    ],
    {
      duration: FOLD.contentRiseMs,
      delay: FOLD.growMs - FOLD.contentRiseMs,
      easing: 'ease-out',
      fill: 'backwards',
    },
  );

  await grow.finished;
}

/**
 * @description 누른 버튼의 아이콘이 한 번 튑니다. 움직임 줄이기 설정이면 움직이지 않습니다.
 * @internal
 */
export function playPressPop(icon: Element | null) {
  if (!icon || typeof icon.animate !== 'function') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  icon.animate(PRESS_POP_KEYFRAMES, { duration: FOLD.pressPopMs, easing: 'ease-out' });
}
