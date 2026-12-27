import { type RefObject, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { canPlayFoldMotion, playChipPop, playFold, playUnfold, playVanish } from './fold-motion';

function useFoldRefs() {
  return {
    cardRef: useRef<HTMLDivElement>(null),
    contentRef: useRef<HTMLDivElement>(null),
    chipRef: useRef<HTMLButtonElement>(null),
    timeChipRef: useRef<HTMLParagraphElement>(null),
    foldButtonRef: useRef<HTMLButtonElement>(null),
  };
}

type FoldRefs = ReturnType<typeof useFoldRefs>;

/** 모션이 움직일 요소를 꺼냅니다. 하나라도 아직 붙지 않았으면 `null`입니다. */
function readTargets(refs: FoldRefs) {
  const card = refs.cardRef.current;
  const content = refs.contentRef.current;
  const chip = refs.chipRef.current;
  const timeChip = refs.timeChipRef.current;
  if (!card || !content || !chip || !timeChip) return null;

  return { card, content, chip, timeChip };
}

/** 지금 보이는 카드나 칩의 아래쪽 끝. 키워드가 없어 둘 다 그리지 않았으면 `null`입니다. */
function measure(refs: FoldRefs, isFolded: boolean) {
  const shown = isFolded ? refs.chipRef.current : refs.cardRef.current;

  return shown && { bottom: shown.getBoundingClientRect().bottom, isFolded };
}

interface PanHideOptions {
  refs: FoldRefs;
  isFolded: boolean;
  /** 접고 펴는 모션이 도는 중인지 */
  isMovingRef: RefObject<boolean>;
  onFold: () => void;
}

/** 판을 끄는 동안 카드와 칩을 숨기고, 다시 보일 때는 접힌 모양으로 돌려놓습니다. 숨길 때 카드나 칩에 있던 포커스는 단어 칩으로 돌려줍니다. */
function usePanHide({ refs, isFolded, isMovingRef, onFold }: PanHideOptions) {
  const [isHidden, setIsHidden] = useState(false);
  const isHiddenRef = useRef(false);
  const hadFocusRef = useRef(false);
  const restoreCardRef = useRef<() => void>(undefined);

  const hide = () => {
    const targets = readTargets(refs);
    const focused = document.activeElement;
    hadFocusRef.current =
      targets !== null && (targets.card.contains(focused) || targets.chip === focused);
    if (targets && !isFolded) restoreCardRef.current = playVanish(targets, isMovingRef.current);

    isHiddenRef.current = true;
    setIsHidden(true);
  };

  const showFolded = () => {
    isHiddenRef.current = false;
    flushSync(() => {
      onFold();
      setIsHidden(false);
    });
    restoreCardRef.current?.();
    restoreCardRef.current = undefined;
    if (hadFocusRef.current) refs.chipRef.current?.focus();
  };

  /** 숨는 중에 접기가 끝나면 부릅니다. 바로 되돌리면 덜 사라진 카드가 원래 크기로 번쩍여서, 다시 보일 때까지 미룹니다. */
  const restoreOnShow = (restoreCard: () => void) => {
    const restoreVanish = restoreCardRef.current;
    restoreCardRef.current = () => {
      restoreVanish?.();
      restoreCard();
    };
  };

  return { isHidden, isHiddenRef, hide, showFolded, restoreOnShow };
}

/**
 * @description 단어 카드의 접힘 상태와 접고 펼치는 모션, 판을 끄는 동안 숨는 상태를 맡습니다.
 *
 * @remarks
 * 돌려받은 ref 다섯을 카드, 카드 내용, 단어 칩, 시간 칩, 접기 버튼에 붙여야 모션이 돕니다. 모션이 도는 동안 `fold`와 `unfold`를 다시 부르면 무시합니다. 접으면 단어 칩으로, 펼치면 접기 버튼으로 포커스를 옮깁니다.
 * @param isInitiallyFolded 처음 그릴 때 접힌 채로 시작할지. 처음 한 번만 읽습니다.
 * @returns 접힘 여부 `isFolded`, 숨김 여부 `isHidden`, 접는 `fold`, 펼치는 `unfold`, 숨기는 `hide`, 접힌 모양으로 다시 보이는 `showFolded`, 보이는 쪽의 아래 끝을 재는 `measure`, 요소에 붙일 ref 다섯
 * @internal
 */
export function useFold(isInitiallyFolded = false) {
  const [isFolded, setIsFolded] = useState(isInitiallyFolded);
  const refs = useFoldRefs();
  const isMovingRef = useRef(false);
  const { isHiddenRef, restoreOnShow, ...panHide } = usePanHide({
    refs,
    isFolded,
    isMovingRef,
    onFold: () => setIsFolded(true),
  });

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
    if (isHiddenRef.current) {
      restoreOnShow(restoreCard);
    } else {
      restoreCard();
      targets.chip.focus();
      await playChipPop(targets.chip, targets.timeChip);
    }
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

  return { isFolded, fold, unfold, measure: () => measure(refs, isFolded), ...panHide, ...refs };
}
