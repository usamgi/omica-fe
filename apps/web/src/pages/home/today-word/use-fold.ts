import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { canPlayFoldMotion, playChipPop, playFold, playUnfold } from './fold-motion';

/**
 * @description 단어 카드의 접힘 상태와 접고 펼치는 모션을 맡습니다.
 *
 * @remarks
 * 돌려받은 ref 다섯을 카드, 카드 내용, 단어 칩, 시간 칩, 접기 버튼에 붙여야 모션이 돕니다. 모션이 도는 동안 다시 부르면 무시합니다. 접으면 단어 칩으로, 펼치면 접기 버튼으로 포커스를 옮깁니다.
 * @param isInitiallyFolded 처음 그릴 때 접힌 채로 시작할지. 처음 한 번만 읽습니다.
 * @returns 접힘 여부 `isFolded`, 접는 `fold`, 펼치는 `unfold`, 요소에 붙일 ref 다섯
 * @internal
 */
export function useFold(isInitiallyFolded = false) {
  const [isFolded, setIsFolded] = useState(isInitiallyFolded);
  const cardRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const chipRef = useRef<HTMLButtonElement>(null);
  const timeChipRef = useRef<HTMLParagraphElement>(null);
  const foldButtonRef = useRef<HTMLButtonElement>(null);
  const isMovingRef = useRef(false);

  const fold = async () => {
    const card = cardRef.current;
    const content = contentRef.current;
    const chip = chipRef.current;
    const timeChip = timeChipRef.current;
    if (!card || !content || !chip || !timeChip || isMovingRef.current) return;

    if (!canPlayFoldMotion(card)) {
      flushSync(() => setIsFolded(true));
      chip.focus();
      return;
    }

    isMovingRef.current = true;
    const restoreCard = await playFold(card, content, chip);
    flushSync(() => setIsFolded(true));
    restoreCard();
    chip.focus();
    await playChipPop(chip, timeChip);
    isMovingRef.current = false;
  };

  const unfold = async () => {
    const card = cardRef.current;
    const content = contentRef.current;
    const chip = chipRef.current;
    if (!card || !content || !chip || isMovingRef.current) return;

    if (!canPlayFoldMotion(card)) {
      flushSync(() => setIsFolded(false));
      foldButtonRef.current?.focus();
      return;
    }

    isMovingRef.current = true;
    flushSync(() => setIsFolded(false));
    foldButtonRef.current?.focus();
    await playUnfold(card, content, chip);
    isMovingRef.current = false;
  };

  return { isFolded, fold, unfold, cardRef, contentRef, chipRef, timeChipRef, foldButtonRef };
}
