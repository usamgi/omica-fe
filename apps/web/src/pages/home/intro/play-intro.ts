/** 단어 카드가 펼쳐졌다 접히는 구간의 길이. 카드 키프레임의 시각은 모두 이 안의 비율입니다. */
const CARD_TIMELINE_MS = 1750;
/** 펼친 단어 카드는 사진 영역과 같은 3:4라 높이가 폭의 4/3입니다. */
const TALL_CARD_ASPECT = 4 / 3;
/** 펼친 카드에서 단어 가운데가 놓이는 높이 비율입니다. 단어 위에 "오늘의 키워드"가 들어갈 자리를 두려고 한가운데(0.5)보다 조금 아래에 놓습니다. */
const WORD_CENTER_RATIO = 0.56;
/** 펼친 카드에서 단어와 "오늘의 키워드"를 키우는 배율과 둘 사이 간격입니다. */
const WORD_SCALE = 2.2;
const WORD_START_SCALE = 2;
const WORD_START_RISE_PX = 20;
const LABEL_SCALE = 1.2;
const LABEL_GAP_PX = 14;
/** 카드가 다 접히기 조금 전부터 남은 시간과 접기 칩이 나오고, 같은 무렵 탭 바와 보드가 나타납니다. 칸은 보드가 보인 뒤에 튀어나옵니다. */
const TIME_CHIP_START_MS = 1700;
const FOLD_CHIP_START_MS = 1780;
/** 카드 아래 전환 버튼은 카드가 제자리로 돌아온 뒤 접기 칩보다 조금 늦게 튀어나옵니다. 카드가 3:4로 커지는 동안 보이면 카드에 밀려 내려갑니다. */
const MODE_SWITCH_START_MS = 1840;
const MODE_SWITCH_DURATION_MS = 400;
const TAB_BAR_START_MS = 1450;
const BOARD_START_MS = 1550;
/** 칩, 탭 바, 보드가 나타나는 길이입니다. 탭 바는 화면 아래에서 멀리 올라와서 가장 깁니다. */
const TIME_CHIP_DURATION_MS = 300;
const FOLD_CHIP_DURATION_MS = 270;
const TAB_BAR_DURATION_MS = 500;
const BOARD_FADE_MS = 300;
/** "오늘의 키워드"와 칩이 떠오르는 거리, 탭 바가 화면 아래에서 올라오는 거리입니다. */
const TEXT_RISE_PX = 6;
const TAB_BAR_RISE_PX = 34;
/** 화면을 누르면 남은 인트로를 이만큼 빠르게 넘깁니다. */
const SKIP_RATE = 5;
/** 움직임 줄이기에서는 움직이지 않고 이 시간에 서서히 나타나기만 합니다. */
const REDUCED_FADE_MS = 400;
/** 내 칸 다음에 차례로 나오는 칸들. 내 칸에서 떨어진 거리(px)입니다. 나머지 칸은 마지막에 한꺼번에 나옵니다. */
const CELL_SEQUENCE: readonly (readonly [number, number])[] = [
  [0, 0],
  [-158, -104],
  [-158, 104],
  [158, -104],
  [158, 104],
  [0, -208],
  [0, 208],
  [-158, 312],
  [158, 312],
  [0, 416],
];
/** 차례로 나오는 칸의 시작 시각과 칸 사이 간격, 나머지 칸이 한꺼번에 나오는 시각입니다. 보드가 다 나타난 뒤에야 순서가 보입니다. */
const CELL_START_MS = 1850;
const CELL_STEP_MS = 70;
const CELL_REST_MS = 2550;
/** 칸이 튀어나오는 길이와 나타나는 길이입니다. 나타나기를 짧게 두어 칸이 먼저 보이고 튀는 모션이 그 뒤에 이어집니다. */
const CELL_POP_MS = 400;
const CELL_FADE_MS = 140;
/** 인트로 곡선. CSS 토큰을 읽지 않고 값을 둡니다. Tailwind가 쓰지 않은 토큰을 내보내지 않아 빈 값이 되면 애니메이션이 에러를 던집니다. */
const EASING = {
  out: 'cubic-bezier(0.22, 1, 0.36, 1)',
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  pop: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
} as const;

interface IntroRun {
  animations: Animation[];
  rate: number;
  easing: typeof EASING;
}

function animate(
  run: IntroRun,
  element: Element,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
) {
  const animation = element.animate(keyframes, { fill: 'both', ...options });
  animation.playbackRate = run.rate;
  run.animations.push(animation);
}

const at = (ms: number, frame: Keyframe): Keyframe => ({
  offset: Math.min(1, ms / CARD_TIMELINE_MS),
  ...frame,
});

/** 요소를 `scale`배로 키웠을 때 그 가운데가 (centerX, centerY)에 오게 하는 transform입니다. */
function placeAt(element: Element, scale: number, centerX: number, centerY: number) {
  const rect = element.getBoundingClientRect();
  const x = centerX - (scale * rect.width) / 2 - rect.left;
  const y = centerY - (scale * rect.height) / 2 - rect.top;

  return `translate(${x}px, ${y}px) scale(${scale})`;
}

function playCardHeight(run: IntroRun, card: HTMLElement) {
  const short = `${card.offsetHeight}px`;
  const tall = `${Math.round(card.offsetWidth * TALL_CARD_ASPECT)}px`;
  const { out, inOut } = run.easing;

  animate(
    run,
    card,
    [
      at(0, { height: short, opacity: 0, easing: out }),
      at(200, { height: short, opacity: 1, easing: out }),
      at(750, { height: tall, opacity: 1, easing: 'linear' }),
      at(1150, { height: tall, opacity: 1, easing: inOut }),
      at(CARD_TIMELINE_MS, { height: short, opacity: 1 }),
    ],
    { duration: CARD_TIMELINE_MS },
  );
}

function playCardText(run: IntroRun, card: HTMLElement) {
  const word = card.querySelector<HTMLElement>('[data-intro="word"]');
  const label = card.querySelector<HTMLElement>('[data-intro="word-label"]');
  if (!word || !label) return;

  const cardRect = card.getBoundingClientRect();
  const centerX = cardRect.left + cardRect.width / 2;
  const wordCenterY = cardRect.top + card.offsetWidth * TALL_CARD_ASPECT * WORD_CENTER_RATIO;
  const wordHeight = word.getBoundingClientRect().height;
  const big = placeAt(word, WORD_SCALE, centerX, wordCenterY);
  const bigStart = placeAt(word, WORD_START_SCALE, centerX, wordCenterY - WORD_START_RISE_PX);
  const labelY = wordCenterY - (wordHeight * WORD_SCALE) / 2 - LABEL_GAP_PX;
  const labelBig = placeAt(label, LABEL_SCALE, centerX, labelY);
  const { out, inOut } = run.easing;

  word.style.transformOrigin = '0 0';
  label.style.transformOrigin = '0 0';

  animate(
    run,
    word,
    [
      at(0, { opacity: 0, transform: bigStart, easing: out }),
      at(300, { opacity: 0, transform: bigStart, easing: out }),
      at(700, { opacity: 1, transform: big, easing: out }),
      at(750, { opacity: 1, transform: big, easing: 'linear' }),
      at(1150, { opacity: 1, transform: big, easing: inOut }),
      at(CARD_TIMELINE_MS, { opacity: 1, transform: 'none' }),
    ],
    { duration: CARD_TIMELINE_MS },
  );
  animate(
    run,
    label,
    [
      at(0, { opacity: 0, transform: `${labelBig} translateY(${TEXT_RISE_PX}px)`, easing: out }),
      at(350, { opacity: 0, transform: `${labelBig} translateY(${TEXT_RISE_PX}px)`, easing: out }),
      at(750, { opacity: 1, transform: `${labelBig} translateY(0px)`, easing: 'linear' }),
      at(1150, { opacity: 1, transform: `${labelBig} translateY(0px)`, easing: inOut }),
      at(CARD_TIMELINE_MS, { opacity: 1, transform: 'none' }),
    ],
    { duration: CARD_TIMELINE_MS },
  );
}

function playCardChips(run: IntroRun, card: HTMLElement) {
  const time = card.querySelector('[data-intro="time"]');
  const fold = card.querySelector('[data-intro="fold"]');
  const { out } = run.easing;

  if (time) {
    animate(
      run,
      time,
      [
        { opacity: 0, transform: `translateY(-${TEXT_RISE_PX}px)` },
        { opacity: 1, transform: 'none' },
      ],
      {
        delay: TIME_CHIP_START_MS,
        duration: TIME_CHIP_DURATION_MS,
        easing: out,
      },
    );
  }
  if (fold) {
    animate(
      run,
      fold,
      [
        { opacity: 0, transform: `translateY(${TEXT_RISE_PX}px)` },
        { opacity: 1, transform: 'none' },
      ],
      {
        delay: FOLD_CHIP_START_MS,
        duration: FOLD_CHIP_DURATION_MS,
        easing: out,
      },
    );
  }
}

function playModeSwitch(run: IntroRun, root: ParentNode) {
  const modeSwitch = root.querySelector('[data-intro="mode-switch"]');
  if (!modeSwitch) return;

  animate(
    run,
    modeSwitch,
    [
      { opacity: 0, transform: `translateY(${TEXT_RISE_PX}px) scale(0.62)` },
      { opacity: 1, transform: 'scale(1.09)', offset: 0.54 },
      { transform: 'scale(0.98)', offset: 0.78 },
      { opacity: 1, transform: 'none' },
    ],
    {
      delay: MODE_SWITCH_START_MS,
      duration: MODE_SWITCH_DURATION_MS,
      easing: 'ease-out',
    },
  );
}

function playWordCard(run: IntroRun, root: ParentNode) {
  const card = root.querySelector<HTMLElement>('[data-intro="word-card"]');
  if (!card || card.getAttribute('aria-hidden') === 'true') return;

  playCardHeight(run, card);
  playCardText(run, card);
  playCardChips(run, card);
  playModeSwitch(run, root);
}

function cellDelay(cell: HTMLElement) {
  const dx = Number(cell.dataset.dx);
  const dy = Number(cell.dataset.dy);
  const order = CELL_SEQUENCE.findIndex(([x, y]) => x === dx && y === dy);

  return order === -1 ? CELL_REST_MS : CELL_START_MS + order * CELL_STEP_MS;
}

function playBoard(run: IntroRun, root: ParentNode) {
  const board = root.querySelector('[data-intro="board"]');
  const tabBar = document.querySelector('[data-intro="tab-bar"]');
  const { out, pop } = run.easing;

  if (tabBar) {
    animate(
      run,
      tabBar,
      [
        { opacity: 0, transform: `translateY(${TAB_BAR_RISE_PX}px)` },
        { opacity: 1, transform: 'none' },
      ],
      {
        delay: TAB_BAR_START_MS,
        duration: TAB_BAR_DURATION_MS,
        easing: out,
      },
    );
  }
  if (board)
    animate(run, board, [{ opacity: 0 }, { opacity: 1 }], {
      delay: BOARD_START_MS,
      duration: BOARD_FADE_MS,
      easing: out,
    });

  for (const cell of root.querySelectorAll<HTMLElement>('[data-intro-cell]')) {
    const delay = cellDelay(cell);
    animate(run, cell, [{ transform: 'scale(0.5)' }, { transform: 'scale(1)' }], {
      delay,
      duration: CELL_POP_MS,
      easing: pop,
    });
    animate(run, cell, [{ opacity: 0 }, { opacity: 1 }], {
      delay,
      duration: CELL_FADE_MS,
      easing: out,
    });
  }
}

function playReduced(run: IntroRun, root: ParentNode) {
  const targets = [
    root.querySelector('[data-intro="word-card"]'),
    root.querySelector('[data-intro="mode-switch"]'),
    root.querySelector('[data-intro="board"]'),
    document.querySelector('[data-intro="tab-bar"]'),
  ];

  for (const target of targets) {
    if (target)
      animate(run, target, [{ opacity: 0 }, { opacity: 1 }], { duration: REDUCED_FADE_MS });
  }
}

/**
 * @description 홈 인트로를 틉니다.
 *
 * @remarks
 * `root` 안의 `data-intro` 표시가 붙은 요소를 움직이고, 탭 바는 문서에서 찾습니다. 도는 동안 `root`를 누르면 칸은 눌리지 않고 5배 빠르게 넘어가며, 움직임 줄이기 설정이면 서서히 나타나기만 합니다. 끝나면 움직임을 모두 지워 원래 스타일로 돌아갑니다.
 * @param onComplete 끝까지 틀었을 때만 불립니다. 중간에 멈추면 불리지 않습니다.
 * @returns 인트로를 바로 멈추는 함수
 * @internal
 */
export function playIntro(root: HTMLElement, onComplete: () => void) {
  const run: IntroRun = {
    animations: [],
    rate: 1,
    easing: EASING,
  };
  const isReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const skip = (event: Event) => {
    event.stopPropagation();
    run.rate = SKIP_RATE;
    for (const animation of run.animations) animation.playbackRate = SKIP_RATE;
  };
  const blockClick = (event: Event) => {
    event.stopPropagation();
    event.preventDefault();
  };
  const finish = () => {
    for (const animation of run.animations) animation.cancel();
    root.removeEventListener('pointerdown', skip, true);
    root.removeEventListener('click', blockClick, true);
  };

  if (isReduced) playReduced(run, root);
  else {
    playWordCard(run, root);
    playBoard(run, root);
  }

  root.addEventListener('pointerdown', skip, true);
  root.addEventListener('click', blockClick, true);

  void Promise.all(run.animations.map((animation) => animation.finished)).then(() => {
    finish();
    onComplete();
  }, finish);

  return finish;
}
