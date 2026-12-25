import { isMotionReduced } from '@/pages/home/is-motion-reduced';

const FOLD = {
  contentFadeMs: 120,
  shrinkMs: 340,
  shrinkEasing: 'cubic-bezier(0.6, 0, 0.8, 0.3)',
  chipPopMs: 300,
  timePopMs: 320,
  timePopDelayMs: 40,
  growMs: 420,
  growEasing: 'cubic-bezier(0.34, 1.32, 0.5, 1)',
  contentRiseMs: 180,
  contentRisePx: 4,
  /** 글자는 카드와 함께 찌그러져 보이지 않게 먼저 지웁니다. */
  vanishTextMs: 80,
  /** 카드가 거의 다 줄었을 때(`shrinkMs`) 사라지기 시작해, 칩 쪽으로 모이는 움직임이 보이게 합니다. */
  vanishDelayMs: 260,
  vanishMs: 140,
  vanishReducedMs: 150,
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

  return !isMotionReduced();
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

const TIME_CHIP_POP_KEYFRAMES: Keyframe[] = [
  { transform: 'scale(0.6)', opacity: 0 },
  { transform: 'scale(1.05)', opacity: 1, offset: 0.6 },
  { transform: 'scale(1)' },
];

interface FoldTargets {
  /** 흰 카드. `transform-origin`이 왼쪽 위여야 합니다. */
  card: HTMLElement;
  /** 카드 안의 내용 */
  content: HTMLElement;
  /** 접힌 뒤 보일 단어 칩 */
  chip: HTMLElement;
}

/**
 * @description 카드를 단어 칩 자리로 줄입니다.
 *
 * @returns 줄어드는 모션이 끝나면 풀리는 약속. 돌려받은 함수로 카드를 원래 모양으로 되돌립니다.
 * @internal
 */
export async function playFold({ card, content, chip }: FoldTargets) {
  const fade = content.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: FOLD.contentFadeMs,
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
    shrink.cancel();
  };
}

const VANISH_KEYFRAMES: Keyframe[] = [
  { opacity: 1, visibility: 'visible' },
  { opacity: 0, visibility: 'hidden' },
];

/**
 * @description 판을 끌기 시작할 때 카드를 단어 칩 쪽으로 줄이며 지웁니다.
 *
 * @remarks
 * 움직임 줄이기 설정이거나 접고 펴는 모션이 돌던 중이면(`isMoving`) 줄이지 않고 투명하게만 만듭니다. 돌려받은 함수를 부를 때까지 카드는 보이지 않습니다.
 * @returns 카드를 원래 모양으로 되돌리는 함수
 * @internal
 */
export function playVanish({ card, content, chip }: FoldTargets, isMoving: boolean) {
  if (typeof card.animate !== 'function') return () => undefined;

  if (isMoving || !canPlayFoldMotion(card)) {
    const fade = card.animate(VANISH_KEYFRAMES, {
      duration: FOLD.vanishReducedMs,
      fill: 'forwards',
    });

    return () => fade.cancel();
  }

  const animations = [
    content.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: FOLD.vanishTextMs,
      fill: 'forwards',
    }),
    card.animate([CARD_KEYFRAME, chipKeyframes(card, chip)], {
      duration: FOLD.shrinkMs,
      easing: FOLD.shrinkEasing,
      fill: 'forwards',
    }),
    card.animate(VANISH_KEYFRAMES, {
      duration: FOLD.vanishMs,
      delay: FOLD.vanishDelayMs,
      fill: 'forwards',
    }),
  ];

  return () => animations.forEach((animation) => animation.cancel());
}

/**
 * @description 접힌 직후 단어 칩과 시간 칩이 살짝 튀며 나타납니다.
 *
 * @returns 단어 칩이 제 크기로 돌아오면 풀리는 약속. 그 전에 칩 크기를 재면 튀는 중의 크기가 나옵니다.
 * @internal
 */
export async function playChipPop(chip: HTMLElement, timeChip: HTMLElement) {
  const pop = chip.animate(CHIP_POP_KEYFRAMES, { duration: FOLD.chipPopMs, easing: 'ease-out' });
  timeChip.animate(TIME_CHIP_POP_KEYFRAMES, {
    duration: FOLD.timePopMs,
    delay: FOLD.timePopDelayMs,
    easing: 'ease-out',
    fill: 'backwards',
  });

  await pop.finished;
}

/**
 * @description 단어 칩 자리에서 카드로 커집니다.
 *
 * @returns 모션이 끝나면 풀리는 약속
 * @internal
 */
export async function playUnfold({ card, content, chip }: FoldTargets) {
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
