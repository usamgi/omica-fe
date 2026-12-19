import type { RefObject } from 'react';

import type { TodayMission } from '@/pages/home/home-types';
import { ChevronDownIcon } from '@/shared/icons';

import { useCountdown } from './use-countdown';
import { useFold } from './use-fold';

/** 접기 버튼은 16px 꺾쇠뿐이라 손가락으로 누르기 어렵습니다. 모양은 그대로 두고 보이지 않는 누름 영역만 사방 8px씩 넓혀 32×32로 만듭니다. */
const FOLD_TOUCH_AREA = "after:absolute after:-inset-2 after:content-['']";

interface TodayWordProps {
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
 * 접으면 단어 칩과 시간 칩으로 바뀌고, 단어 칩을 누르면 다시 펼쳐집니다. 접은 상태는 기억하지 않아 화면을 열 때마다 `isInitiallyFolded`대로 시작합니다. 카드와 두 칩의 `data-board-cover`는 반응 뿅이 가려지는 자리를 피하는 표시입니다.
 * @internal
 * @name TodayWord
 */
export function TodayWord({ mission, isInitiallyFolded = false }: TodayWordProps) {
  const { isFolded, fold, unfold, cardRef, contentRef, chipRef, timeChipRef, foldButtonRef } =
    useFold(isInitiallyFolded);
  const timeText = `${useCountdown()} 남음`;

  if (!mission) {
    return (
      <p className="rounded-3xl bg-white p-4 text-body-s-medium text-grey-500 shadow-400">
        오늘의 키워드가 아직 없어요
      </p>
    );
  }

  return (
    <div className="relative">
      <div
        inert={!isFolded}
        aria-hidden={!isFolded}
        className={`flex h-10 items-center justify-between ${isFolded ? '' : 'invisible'}`}
      >
        <FoldedChips
          chipRef={chipRef}
          timeChipRef={timeChipRef}
          word={mission.word}
          timeText={timeText}
          onUnfold={unfold}
        />
      </div>

      <div
        ref={cardRef}
        data-intro="word-card"
        data-board-cover
        inert={isFolded}
        aria-hidden={isFolded}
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

interface FoldedChipsProps {
  chipRef: RefObject<HTMLButtonElement | null>;
  timeChipRef: RefObject<HTMLParagraphElement | null>;
  word: string;
  timeText: string;
  onUnfold: () => void;
}

function FoldedChips({ chipRef, timeChipRef, word, timeText, onUnfold }: FoldedChipsProps) {
  return (
    <>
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
      <p
        ref={timeChipRef}
        data-board-cover
        className="rounded-full bg-white px-4 py-2 text-body-s-semibold leading-6 text-grey-800 tabular-nums shadow-400"
      >
        {timeText}
      </p>
    </>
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
