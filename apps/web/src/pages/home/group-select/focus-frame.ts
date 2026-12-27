import { CARD_HEIGHT } from '@/pages/home/board/board-layout';

/** 키운 사진과 위아래 UI 사이 */
const GAP_PX = 8;
/** 시안에서 펼친 키워드 카드 아래에 있던 전환 버튼 자리(간격 12, 높이 44). 버튼은 뺐지만 사진 크기를 시안과 같게 하려고 비워 둡니다. */
const SWITCH_AREA_PX = 56;

interface FocusFrameOptions {
  /** 키워드 카드나 칩의 아래쪽 끝 */
  wordBottom: number;
  isFolded: boolean;
  /** 다 커진 선택창의 위쪽 끝 */
  sheetTop: number;
}

/**
 * @description 키운 사진이 채울 위아래 끝
 *
 * @remarks
 * 짧은 화면에서 전환 버튼 자리를 비우면 사진이 오히려 작아지므로, 그때는 키워드 카드 바로 아래부터 채웁니다.
 * @internal
 */
export function focusFrame({ wordBottom, isFolded, sheetTop }: FocusFrameOptions) {
  const bottom = sheetTop - GAP_PX;
  const nearWord = wordBottom + GAP_PX;
  const designed = isFolded ? nearWord : nearWord + SWITCH_AREA_PX;

  return { top: bottom - designed >= CARD_HEIGHT ? designed : nearWord, bottom };
}
