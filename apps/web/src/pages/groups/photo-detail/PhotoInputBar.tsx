import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';

import { useKeyboardHeight } from '@/shared/hooks/use-keyboard-height';
import { ChevronUpIcon, CommentIcon } from '@/shared/icons';
import { limitCharacters } from '@/shared/lib/text-length';

import { GLASS } from './glass';
import { useKeyboardOpen } from './use-keyboard-open';

/** 한마디 글자 수 상한 (ROM-04f) */
export const MAX_COMMENT_LENGTH = 500;

/** 한 줄 높이(px). 입력창은 3줄까지 늘어나고 그 뒤로는 안에서 스크롤합니다 (ROM-04g, 04h). */
const LINE_HEIGHT = 24;
const MAX_LINES = 3;

/** 빈 채로 입력에서 벗어나면 이만큼 뒤 닫힙니다(ms) (ROM-04f). */
const CLOSE_DELAY = 120;

/** 입력창이 키보드와 함께 올라오고 내려가는 움직임 (ROM-04f) */
const MOVE: KeyframeAnimationOptions = { duration: 250, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' };

interface PhotoInputBarProps {
  commentCount: number;
  /** 주면 가려진 사진이라 입력창을 눌러도 글을 쓰지 않고 이것만 부릅니다 (ROM-04k1). */
  onLockedTap?: () => void;
  onComments: () => void;
  /** 보내기를 누르면 앞뒤 공백을 지운 한마디로 불립니다. */
  onSend: (text: string) => void;
  /** 입력창이 키보드 위로 올라가고 내려올 때 불립니다. 올라가 있는 동안 이모티콘 줄을 숨깁니다. */
  onRaisedChange: (isRaised: boolean) => void;
}

/**
 * @description 사진 아래의 한마디 입력과 댓글 버튼 (ROM-04f, 04g, 04h)
 *
 * @remarks
 * 입력하는 동안 댓글 버튼이 숨고 입력창이 화면 폭으로 넓어집니다. 키보드가 올라오면 키보드 12px 위에 붙고, 키보드가 없는 웹에서는 제자리에서 씁니다.
 * 글이 생기면 보내기 버튼이 나타납니다. 3줄까지 위로 늘고, 그 뒤로는 안에서 스크롤하며 위쪽이 흐려집니다. 빈 채로 벗어나면 닫히고, 글이 있으면 글은 남긴 채 닫힙니다.
 */
export function PhotoInputBar({
  commentCount,
  onLockedTap,
  onComments,
  onSend,
  onRaisedChange,
}: PhotoInputBarProps) {
  const [draft, setDraft] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [lineCount, setLineCount] = useState(1);
  const keyboardHeight = useKeyboardHeight();
  const isRaised = useKeyboardOpen(isTyping);
  const fieldRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const mirrorRef = useRef<HTMLTextAreaElement>(null);
  const lastBottomRef = useRef<number | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(closeTimerRef.current), []);

  const hasText = draft.trim().length > 0;
  const isScrolling = isTyping && lineCount > MAX_LINES;

  // 같은 폭의 숨은 칸으로 몇 줄인지 센다
  useLayoutEffect(() => {
    const mirror = mirrorRef.current;
    if (mirror) setLineCount(Math.max(1, Math.round(mirror.scrollHeight / LINE_HEIGHT)));
  }, [draft, isTyping, isRaised]);

  // 제자리와 키보드 위를 오갈 때, 바뀌기 전 자리에서 미끄러져 온다
  useLayoutEffect(() => {
    const field = fieldRef.current;
    if (!field) return;
    const from = lastBottomRef.current;
    const to = field.getBoundingClientRect().bottom;
    lastBottomRef.current = to;
    if (from !== null && from !== to) {
      field.animate?.([{ translate: `0 ${from - to}px` }, { translate: '0 0' }], MOVE);
    }
  }, [isRaised]);

  useEffect(() => onRaisedChange(isRaised), [isRaised, onRaisedChange]);

  const handleFocus = () => {
    clearTimeout(closeTimerRef.current);
    lastBottomRef.current = fieldRef.current?.getBoundingClientRect().bottom ?? null;
    setIsTyping(true);
  };

  const handleBlur = () => {
    closeTimerRef.current = setTimeout(() => setIsTyping(false), CLOSE_DELAY);
  };

  const send = () => {
    onSend(draft.trim());
    setDraft('');
    textareaRef.current?.blur();
  };

  if (onLockedTap) {
    return (
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onLockedTap}
          className={`h-13 min-w-0 flex-1 rounded-[1.625rem] px-5 text-left text-body-l-semibold text-grey-400 ${GLASS}`}
        >
          사진에 한마디를 남겨보세요
        </button>
        <CommentButton count={commentCount} onClick={onComments} />
      </div>
    );
  }

  const visibleLines = isTyping ? Math.min(lineCount, MAX_LINES) : 1;
  // 키보드 위에서는 시안의 글자 폭 262px, 제자리에서는 보내기 버튼만큼 비운다
  const textClass = `w-full resize-none bg-transparent text-body-l-semibold text-white outline-none ${
    isRaised ? 'pr-[5.5625rem] pl-[1.0625rem]' : isTyping ? 'pr-12 pl-5' : 'px-5'
  }`;

  return (
    // 입력창이 키보드 위로 떠나도 이 줄의 높이는 남겨 둔다. 제자리에서 쓸 때는 위로 늘어난다
    <div className={`flex items-end ${isRaised ? 'h-13' : ''}`}>
      <div
        ref={fieldRef}
        style={{ '--keyboard': `${keyboardHeight}px` } as CSSProperties}
        className={
          isRaised
            ? 'fixed inset-x-4 bottom-[calc(var(--keyboard)+0.75rem)] z-60 transition-[bottom] duration-250 ease-screen'
            : 'relative min-w-0 flex-1'
        }
      >
        <div
          className={`relative overflow-hidden ${
            isRaised
              ? 'rounded-3xl border border-grey-600 bg-grey-opacity-700 pt-3.5 pb-2'
              : `rounded-[1.625rem] pt-3.5 pb-3.5 ${GLASS}`
          }`}
        >
          <textarea
            ref={textareaRef}
            value={draft}
            onChange={(event) => setDraft(limitCharacters(event.target.value, MAX_COMMENT_LENGTH))}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={(event) => {
              if (event.key === 'Escape') event.currentTarget.blur();
            }}
            placeholder="사진에 한마디를 남겨보세요"
            aria-label="사진에 한마디"
            rows={1}
            style={{ height: visibleLines * LINE_HEIGHT }}
            className={`block [scrollbar-width:none] transition-[height] duration-150 ease-in-out placeholder:text-grey-400 ${textClass} ${
              isTyping ? 'overflow-y-auto' : 'overflow-hidden whitespace-nowrap'
            }`}
          />
          {/* 몇 줄인지 세는 숨은 칸. 입력창과 폭과 글자가 같다 */}
          <textarea
            ref={mirrorRef}
            value={draft}
            readOnly
            tabIndex={-1}
            aria-hidden
            rows={1}
            className={`invisible absolute top-0 left-0 h-6 overflow-hidden ${textClass}`}
          />
          <span
            aria-hidden
            className={`pointer-events-none absolute inset-x-0 top-0 h-7 bg-linear-to-b to-transparent transition-opacity duration-150 ${isRaised ? 'from-[#34373c]' : 'from-grey-700'} ${
              isScrolling ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {isTyping && hasText ? (
            <button
              type="button"
              aria-label="한마디 보내기"
              // 누르는 동안 입력이 포커스를 잃어 닫히지 않게 한다
              onPointerDown={(event) => event.preventDefault()}
              onClick={send}
              className={`absolute flex size-9 items-center justify-center rounded-full bg-white text-grey-900 ${
                isRaised ? 'right-1.75 bottom-1.25' : 'right-2 bottom-2'
              }`}
            >
              <ChevronUpIcon />
            </button>
          ) : null}
        </div>
      </div>
      {/* 쓰는 동안 댓글 버튼이 0.3초 동안 접히며 사라지고, 입력창이 그만큼 넓어진다. 위로 나온 개수 배지는 자르지 않는다 */}
      <div
        inert={isTyping}
        aria-hidden={isTyping}
        className={`-mt-2 -mr-1 flex shrink-0 overflow-hidden pt-2 pr-1 transition-[width,margin,opacity] duration-300 ease-screen ${
          isTyping ? 'ml-0 w-0 opacity-0' : 'ml-3 w-15'
        }`}
      >
        <CommentButton count={commentCount} onClick={onComments} />
      </div>
    </div>
  );
}

function CommentButton({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={`댓글 ${count}개`}
      onClick={onClick}
      className={`relative h-13 w-14 shrink-0 rounded-[1.625rem] text-white ${GLASS}`}
    >
      <CommentIcon className="absolute top-3.5 left-4 size-6" />
      <span
        aria-hidden
        className="absolute -top-1 left-9 flex h-5 min-w-5 items-center justify-center rounded-full bg-grey-900 px-1.5 text-caption-m-semibold outline-[1.5px] outline-white-opacity-800"
      >
        {count}
      </span>
    </button>
  );
}
