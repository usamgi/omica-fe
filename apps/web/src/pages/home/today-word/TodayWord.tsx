import { type ReactNode, type Ref, type RefObject, useImperativeHandle } from 'react';

import type { TodayMission } from '@/pages/home/home-types';
import { ChevronDownIcon } from '@/shared/icons';

import { BoardModeSwitch } from './BoardModeSwitch';
import { useCountdown } from './use-countdown';
import { useFold } from './use-fold';

/** 접기 버튼은 16px 꺾쇠뿐이라 손가락으로 누르기 어렵습니다. 모양은 그대로 두고 보이지 않는 누름 영역만 사방 8px씩 넓혀 32×32로 만듭니다. */
const FOLD_TOUCH_AREA = "after:absolute after:-inset-2 after:content-['']";

/** 카드 밖에서 단어 카드를 다루는 손잡이 */
export interface TodayWordHandle {
  /** 카드를 칩으로 접습니다. 이미 접혔거나 접고 펴는 중이면 아무 일도 하지 않습니다. */
  fold: () => void;
}

interface TodayWordProps {
  /** 판을 끌기 시작할 때 카드를 접으려고 화면이 붙입니다. */
  ref?: Ref<TodayWordHandle>;
  /** 오늘의 키워드. 아직 없으면 `null`이고 안내 문구를 보여 줍니다. */
  mission: TodayMission | null;
  /**
   * @description 접힌 채로 시작할지. 처음 그릴 때 한 번만 읽습니다.
   * @default false
   */
  isInitiallyFolded?: boolean;
  /** 전환 버튼의 "커뮤니티"를 누르면 불립니다. */
  onCommunity: () => void;
}

/**
 * @description 오늘의 키워드와 자정까지 남은 시간을 보여 주는 카드
 *
 * @remarks
 * 접으면 단어 칩과 작은 전환 버튼으로 바뀌고, 칩을 누르면 다시 펼쳐집니다. 판을 끌기 시작하면 화면이 `ref`의 `fold`로 접습니다. 접은 상태는 기억하지 않아 화면을 열 때마다 `isInitiallyFolded`대로 시작합니다.
 * @internal
 * @name TodayWord
 */
export function TodayWord({
  ref,
  mission,
  isInitiallyFolded = false,
  onCommunity,
}: TodayWordProps) {
  const {
    isFolded,
    fold,
    foldQuietly,
    unfold,
    cardRef,
    contentRef,
    chipRef,
    compactSwitchRef,
    wideSwitchRef,
    foldButtonRef,
  } = useFold(isInitiallyFolded);
  useImperativeHandle(ref, () => ({ fold: () => void foldQuietly() }));
  const timeText = `${useCountdown()} 남음`;

  if (!mission) return <MissingWord />;

  return (
    <div className="relative">
      <FoldedRow isShown={isFolded}>
        <FoldedChip chipRef={chipRef} word={mission.word} onUnfold={unfold} />
        <BoardModeSwitch
          ref={compactSwitchRef}
          isCompact
          onCommunity={onCommunity}
          className="origin-right"
        />
      </FoldedRow>
      <ExpandedStack
        isShown={!isFolded}
        cardRef={cardRef}
        wideSwitch={
          <BoardModeSwitch ref={wideSwitchRef} data-intro="mode-switch" onCommunity={onCommunity} />
        }
      >
        <ExpandedContent
          contentRef={contentRef}
          foldButtonRef={foldButtonRef}
          word={mission.word}
          timeText={timeText}
          onFold={fold}
        />
      </ExpandedStack>
    </div>
  );
}

function MissingWord() {
  return (
    <p className="rounded-3xl bg-white p-4 text-body-s-medium text-grey-500 shadow-400">
      오늘의 키워드가 아직 없어요
    </p>
  );
}

interface FoldedRowProps {
  isShown: boolean;
  children: ReactNode;
}

/** 접힌 줄. 펼친 동안에도 자리를 지켜 아래 보드가 움직이지 않게 합니다. */
function FoldedRow({ isShown, children }: FoldedRowProps) {
  return (
    <div
      inert={!isShown}
      aria-hidden={!isShown}
      className={`flex h-10 items-center justify-between ${isShown ? '' : 'invisible'}`}
    >
      {children}
    </div>
  );
}

interface ExpandedStackProps {
  isShown: boolean;
  cardRef: RefObject<HTMLDivElement | null>;
  /** 카드 아래 오른쪽 끝에 놓이는 전환 버튼 */
  wideSwitch: ReactNode;
  children: ReactNode;
}

/** 펼친 카드와 그 아래 전환 버튼. 접힌 줄 위에 겹쳐 놓입니다. 묶음은 화면 폭 전체라, 카드와 버튼 밖의 빈 자리는 눌리지 않게 해 아래 판으로 터치를 보냅니다. */
function ExpandedStack({ isShown, cardRef, wideSwitch, children }: ExpandedStackProps) {
  return (
    <div
      inert={!isShown}
      aria-hidden={!isShown}
      className={`pointer-events-none absolute inset-x-0 top-0 flex flex-col items-end gap-3 [&>*]:pointer-events-auto ${isShown ? '' : 'invisible'}`}
    >
      <div
        ref={cardRef}
        data-intro="word-card"
        data-board-cover
        aria-hidden={!isShown}
        className="w-full origin-top-left rounded-3xl bg-white shadow-400"
      >
        {children}
      </div>
      {wideSwitch}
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
