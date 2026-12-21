import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { canPlayFoldMotion, playChipPop, playFold, playUnfold } from './fold-motion';

function useFoldRefs() {
  return {
    cardRef: useRef<HTMLDivElement>(null),
    contentRef: useRef<HTMLDivElement>(null),
    chipRef: useRef<HTMLButtonElement>(null),
    compactSwitchRef: useRef<HTMLDivElement>(null),
    wideSwitchRef: useRef<HTMLDivElement>(null),
    foldButtonRef: useRef<HTMLButtonElement>(null),
  };
}

type FoldRefs = ReturnType<typeof useFoldRefs>;

/** 모션이 움직일 요소를 꺼냅니다. 하나라도 아직 붙지 않았으면 `null`입니다. */
function readTargets(refs: FoldRefs) {
  const card = refs.cardRef.current;
  const content = refs.contentRef.current;
  const chip = refs.chipRef.current;
  const compactSwitch = refs.compactSwitchRef.current;
  const wideSwitch = refs.wideSwitchRef.current;
  if (!card || !content || !chip || !compactSwitch || !wideSwitch) return null;

  return { card, content, chip, compactSwitch, wideSwitch };
}

/**
 * @description 단어 카드의 접힘 상태와 접고 펼치는 모션을 맡습니다.
 *
 * @remarks
 * 돌려받은 ref 여섯을 카드, 카드 내용, 단어 칩, 작은 전환 버튼, 펼친 전환 버튼, 접기 버튼에 붙여야 모션이 돕니다. 모션이 도는 동안 다시 부르면 무시합니다. 접으면 단어 칩으로, 펼치면 접기 버튼으로 포커스를 옮깁니다.
 * @param isInitiallyFolded 처음 그릴 때 접힌 채로 시작할지. 처음 한 번만 읽습니다.
 * @returns 접힘 여부 `isFolded`, 접는 `fold`, 펼치는 `unfold`, 요소에 붙일 ref 여섯
 * @internal
 */
export function useFold(isInitiallyFolded = false) {
  const [isFolded, setIsFolded] = useState(isInitiallyFolded);
  const refs = useFoldRefs();
  const isMovingRef = useRef(false);

  const fold = async () => {
    const targets = readTargets(refs);
    if (!targets || isMovingRef.current) return;

    if (!canPlayFoldMotion(targets.card)) {
      flushSync(() => setIsFolded(true));
      targets.chip.focus();
      return;
    }

    isMovingRef.current = true;
    const restoreCard = await playFold(targets);
    flushSync(() => setIsFolded(true));
    restoreCard();
    targets.chip.focus();
    await playChipPop(targets.chip, targets.compactSwitch);
    isMovingRef.current = false;
  };

  const unfold = async () => {
    const targets = readTargets(refs);
    if (!targets || isMovingRef.current) return;

    if (!canPlayFoldMotion(targets.card)) {
      flushSync(() => setIsFolded(false));
      refs.foldButtonRef.current?.focus();
      return;
    }

    isMovingRef.current = true;
    flushSync(() => setIsFolded(false));
    refs.foldButtonRef.current?.focus();
    await playUnfold(targets);
    isMovingRef.current = false;
  };

  return { isFolded, fold, unfold, ...refs };
}
