import { type Ref, type RefObject, useImperativeHandle } from 'react';

import type { TodayMission } from '@/pages/home/home-types';
import { ChevronDownIcon } from '@/shared/icons';

import { useCountdown } from './use-countdown';
import { useFold } from './use-fold';

/** 접기 버튼은 16px 꺾쇠뿐이라 손가락으로 누르기 어렵습니다. 모양은 그대로 두고 보이지 않는 누름 영역만 사방 8px씩 넓혀 32×32로 만듭니다. */
const FOLD_TOUCH_AREA = "after:absolute after:-inset-2 after:content-['']";

/** 판을 끄는 동안의 칩 모션. 하단 탭 바(`TabLayout`)와 시간과 곡선이 같아야 함께 움직입니다. */
const PAN_SHOWN =
  '[transition:translate_.42s_cubic-bezier(.34,1.32,.5,1)_.16s,scale_.42s_cubic-bezier(.34,1.32,.5,1)_.16s,opacity_.12s_linear_.16s] motion-reduce:[transition:opacity_.15s]';
const PAN_HIDDEN =
  'invisible opacity-0 [transition:translate_.34s_cubic-bezier(.6,0,.8,.3),scale_.34s_cubic-bezier(.6,0,.8,.3),opacity_.14s_linear_.26s,visibility_0s_.4s] motion-safe:-translate-y-4 motion-safe:scale-60 motion-reduce:[transition:opacity_.15s,visibility_0s_.15s]';

/** 카드 밖에서 단어 카드를 다루는 손잡이 */
export interface TodayWordHandle {
  /** 카드나 칩을 모션과 함께 숨깁니다. */
  hide: () => void;
  /** 숨긴 것을 다시 보입니다. 펼쳐 두었어도 접힌 칩으로 나옵니다. */
  showFolded: () => void;
  /** 지금 보이는 카드나 칩의 아래쪽 끝(뷰포트 기준 px)과 접혔는지. 키워드가 없으면 `null`입니다. */
  measure: () => { bottom: number; isFolded: boolean } | null;
}

interface TodayWordProps {
  /** 판을 끄는 동안 카드를 숨기려고 화면이 붙입니다. */
  ref?: Ref<TodayWordHandle>;
  /** 오늘의 키워드. 아직 없으면 `null`이고 안내 문구를 보여 줍니다. */
  mission: TodayMission | null;
  /**
   * @description 접힌 채로 시작할지. 처음 그릴 때 한 번만 읽습니다.
   * @default false
   */
  isInitiallyFolded?: boolean;
}

/**
 * @description 오늘의 키워드와 자정까지 남은 시간을 보여 주는 카드
 *
 * @remarks
 * 접으면 단어 칩과 시간 칩으로 바뀌고, 칩을 누르면 다시 펼쳐집니다. 판을 끄는 동안에는 화면이 `ref`로 숨겼다가 접힌 채로 다시 보입니다. 접은 상태는 기억하지 않아 화면을 열 때마다 `isInitiallyFolded`대로 시작합니다.
 * @internal
 * @name TodayWord
 */
export function TodayWord({ ref, mission, isInitiallyFolded = false }: TodayWordProps) {
  const {
    isFolded,
    isHidden,
    fold,
    unfold,
    hide,
    showFolded,
    measure,
    cardRef,
    contentRef,
    chipRef,
    timeChipRef,
    foldButtonRef,
  } = useFold(isInitiallyFolded);
  useImperativeHandle(ref, () => ({ hide, showFolded, measure }));
  const timeText = `${useCountdown()} 남음`;

  if (!mission) return <MissingWord isHidden={isHidden} />;

  return (
    <div className="relative">
      <FoldedRow
        isFolded={isFolded}
        isHidden={isHidden}
        chipRef={chipRef}
        timeChipRef={timeChipRef}
        word={mission.word}
        timeText={timeText}
        onUnfold={unfold}
      />
      <div
        ref={cardRef}
        data-intro="word-card"
        data-board-cover
        inert={isFolded || isHidden}
        aria-hidden={isFolded || isHidden}
        className={`absolute inset-x-0 top-0 origin-top-left rounded-3xl bg-white shadow-400 ${isFolded ? 'invisible' : ''}`}
      >
        <ExpandedContent
          contentRef={contentRef}
          foldButtonRef={foldButtonRef}
          word={mission.word}
          timeText={timeText}
          onFold={fold}
        />
      </div>
    </div>
  );
}

function MissingWord({ isHidden }: { isHidden: boolean }) {
  return (
    <p
      className={`origin-top-left rounded-3xl bg-white p-4 text-body-s-medium text-grey-500 shadow-400 ${isHidden ? PAN_HIDDEN : PAN_SHOWN}`}
    >
      오늘의 키워드가 아직 없어요
    </p>
  );
}

interface FoldedRowProps {
  isFolded: boolean;
  /** 판을 끄는 동안의 숨김과 나옴. 칩 자체의 튀는 모션과 기준점이 달라 칩을 감싼 요소에 붙입니다. */
  isHidden: boolean;
  chipRef: RefObject<HTMLButtonElement | null>;
  timeChipRef: RefObject<HTMLParagraphElement | null>;
  word: string;
  timeText: string;
  onUnfold: () => void;
}

/** 접힌 줄. 펼친 동안에도 자리를 지켜 카드가 줄어들 칩 자리를 잴 수 있게 합니다. */
function FoldedRow({
  isFolded,
  isHidden,
  chipRef,
  timeChipRef,
  word,
  timeText,
  onUnfold,
}: FoldedRowProps) {
  const isShown = isFolded && !isHidden;
  const panClass = isHidden ? PAN_HIDDEN : PAN_SHOWN;

  return (
    <div
      inert={!isShown}
      aria-hidden={!isShown}
      className={`flex h-10 items-center justify-between ${isFolded ? '' : 'invisible'}`}
    >
      <div className={`origin-top-left ${panClass}`}>
        <FoldedChip chipRef={chipRef} word={word} onUnfold={onUnfold} />
      </div>
      <div className={`origin-top-right ${panClass}`}>
        <p
          ref={timeChipRef}
          data-board-cover
          className="rounded-full bg-white px-4 py-2 text-body-s-semibold leading-6 text-grey-800 tabular-nums shadow-400"
        >
          {timeText}
        </p>
      </div>
    </div>
  );
}

interface FoldedChipProps {
  chipRef: RefObject<HTMLButtonElement | null>;
  word: string;
  onUnfold: () => void;
}

function FoldedChip({ chipRef, word, onUnfold }: FoldedChipProps) {
  return (
    <button
      ref={chipRef}
      type="button"
      data-board-cover
      aria-expanded={false}
      aria-label={`오늘의 키워드 ${word}`}
      onClick={onUnfold}
      className="flex cursor-pointer items-center gap-2 rounded-full bg-white px-4 py-2 shadow-400"
    >
      <span className="text-body-s-medium leading-6 text-grey-500">오늘의 키워드</span>
      <span className="flex items-center gap-1">
        <span className="text-body-l-semibold font-bold text-grey-800">{word}</span>
        <ChevronDownIcon className="size-4 text-grey-500" />
      </span>
    </button>
  );
}

interface ExpandedContentProps {
  contentRef: RefObject<HTMLDivElement | null>;
  foldButtonRef: RefObject<HTMLButtonElement | null>;
  word: string;
  timeText: string;
  onFold: () => void;
}

function ExpandedContent({
  contentRef,
  foldButtonRef,
  word,
  timeText,
  onFold,
}: ExpandedContentProps) {
  return (
    <div ref={contentRef} className="flex flex-col gap-2 p-4">
      <div className="flex items-center justify-between">
        <p data-intro="word-label" className="text-body-s-medium leading-6 text-grey-500">
          오늘의 키워드
        </p>
        <p data-intro="time" className="text-body-s-semibold leading-6 text-grey-900 tabular-nums">
          {timeText}
        </p>
      </div>
      <div className="flex items-end justify-between">
        <p data-intro="word" className="text-display-word tracking-normal text-grey-900">
          {word}
        </p>
        <button
          ref={foldButtonRef}
          data-intro="fold"
          type="button"
          aria-label="접기"
          aria-expanded
          onClick={onFold}
          className={`relative flex cursor-pointer items-center text-grey-500 ${FOLD_TOUCH_AREA}`}
        >
          <ChevronDownIcon className="size-4 rotate-180" />
        </button>
      </div>
    </div>
  );
}
