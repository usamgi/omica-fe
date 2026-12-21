/** 카드 안의 원 영역. 카드 왼쪽 위가 (0, 0)이고 단위는 시안 px입니다. */
export interface CircleArea {
  shape: 'circle';
  centerX: number;
  centerY: number;
  diameter: number;
}

/** 카드 안의 사각 영역. 왼쪽이 음수이거나 오른쪽이 카드 폭보다 커서 카드 밖으로 걸쳐도 잘못된 값이 아닙니다. */
export interface RectArea {
  shape: 'rect';
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * @description 반응 뿅의 조정값. 디자이너가 숫자를 자주 바꿔 달라고 해 한곳에 모읍니다.
 *
 * @remarks
 * 이모지 크기는 반응에 크기 값이 없어 정해진 범위에서 무작위로 고릅니다.
 * @internal
 */
export const REACT_CONFIG = {
  /** 동시에 떠 있는 최대 개수 = 보이는 카드 × 비율(반올림, 최소 1) */
  ratio: 0.25,
  minConcurrent: 1,
  lifeMs: 2600,
  fadeMs: 320,
  /** 다음 뿅까지 = 보이는 시간 ÷ 최대 개수 × 이 범위의 무작위 배수 */
  gapMultiplier: { min: 1, max: 2 },
  firstMs: 300,
  /** 내 사진을 올린 직후 다시 시작하기까지. 내려앉는 모션과 덮개가 걷히는 모션이 끝난 뒤 뜨게 합니다. */
  afterShotMs: 2800,
  /** 꽉 찼을 때 하나가 사라지기를 기다리며 다시 보는 간격 */
  waitPollMs: 100,
  /** 띄울 수 없을 때(너무 작게 줄임, 반응 있는 카드 없음) 다시 보는 간격 */
  idlePollMs: 500,
  /** 이모지 몇 번에 한마디 한 번 */
  emojiPerComment: 2,
  /** 이 배율보다 작으면 뿅이 없습니다. */
  hiddenBelowZoom: 0.6,
  /** 이 배율보다 작으면 이모지만 뜹니다. */
  emojiOnlyBelowZoom: 0.85,
  emojiSize: { min: 44, max: 53 },
  comment: { maxChars: 8, height: 40, maxWidth: 127, paddingX: 12, charWidth: 14 },
  /** 새 사진이 오면 떠 있던 것을 지우고, 새 카드에 첫 뿅을 띄우고, 다시 시작하는 시각 */
  arrival: { firstPopMs: 550, resumeMs: 900 },
  /** 카드의 이름 칩. 어느 카드의 뿅이든 이 칩은 가리지 않습니다. */
  nameChip: { left: 10, top: 168, right: 52, bottom: 190 },
  emojiAreas: [
    { shape: 'circle', centerX: 35, centerY: 32.5, diameter: 63 },
    { shape: 'circle', centerX: 121, centerY: 27.5, diameter: 73 },
  ] satisfies readonly CircleArea[],
  commentAreas: [
    { shape: 'rect', left: -63, top: 70, right: 70, bottom: 159 },
    { shape: 'rect', left: 77, top: 83, right: 210, bottom: 172 },
  ] satisfies readonly RectArea[],
} as const;
