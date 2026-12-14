import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';

import { useKeyboardHeight } from '@/shared/hooks/use-keyboard-height';
import { ChevronUpIcon, MoreIcon } from '@/shared/icons';
import { MAX_COMMENT_LENGTH } from '@/shared/lib/input-limits';
import { limitCharacters } from '@/shared/lib/text-length';

import emptyIcon from './comment-empty.svg';
import { CommentContent } from './CommentContent';
import { CommentMenu, type CommentAction } from './CommentMenu';
import type { PhotoComment } from './group-photo';
import { PhotoSheet } from './PhotoSheet';
import { useKeyboardOpen, useVisibleHeight } from './use-keyboard-open';

/** 시트 높이(px). 손잡이·제목 68 + 구분선 1 + 목록 + 입력 바 76 (ROM-04d) */
const SHEET_HEIGHT = 470;
/** 키보드가 올라오면 시트 위 끝이 화면 위에서 이만큼(px)까지 올라옵니다 (ROM-04d1). */
const RAISED_TOP = 117;
/** 손잡이와 제목 줄 높이(px). 구분선은 그 아래 목록 쪽에 붙습니다. */
const HEADER_HEIGHT = 68;
/** 지운 댓글 줄이 빠지는 시간(ms). 다 빠지면 남은 줄을 다시 그립니다 (ROM-04n3). */
const LEAVE_DURATION = 200;

interface CommentSheetProps {
  isOpen: boolean;
  onClose: () => void;
  /** 오래된 순 댓글. 시트에는 최신이 맨 위로 보입니다. */
  comments: PhotoComment[];
  /** 아직 읽지 않은 이전 댓글 수. 제목과 '이전 댓글 n개'에 더해 셉니다. */
  previousCount: number;
  /** 가려진 댓글 없이 아래 끝까지 봤는데 이전 댓글이 남았을 때 '이전 댓글'을 누르면 불립니다. */
  onLoadPrevious: () => void;
  /** 방금 남긴 댓글. 1.6초 동안 밝게 보입니다 (ROM-04d2). */
  highlightId: string | null;
  /** 보내기를 누르면 앞뒤 공백을 지운 글로 불립니다. */
  onSend: (text: string) => void;
  /** 댓글 메뉴에서 고르면 불립니다. 메뉴는 먼저 닫힙니다 (ROM-04n2, 04u). */
  onMenuSelect: (action: CommentAction, comment: PhotoComment) => void;
}

/**
 * @description 사진의 댓글 시트 (ROM-04d, 04d1, 04d2, 04m)
 *
 * @remarks
 * 최신 댓글이 맨 위입니다. 열 때마다 줄이 아래 6px에서 떠오르고, 아래에 가려진 댓글이나 아직 읽지 않은 이전 댓글이 있으면 '이전 댓글 n개'를 띄웁니다. 누르면 가려진 댓글로 내려가고, 다 내려가 있으면 이전 댓글을 읽습니다.
 * 입력하다 키보드가 올라오면 시트 위 끝이 화면 위 117px까지 올라와 키보드 위에 붙습니다. 보내면 목록 맨 위로 스크롤합니다.
 * 댓글의 ⋯를 누르면 메뉴가 뜹니다. 열린 동안 댓글이 빠지면 그 줄이 왼쪽으로 빠진 뒤 남은 줄이 다시 떠오릅니다.
 */
export function CommentSheet({
  isOpen,
  onClose,
  comments,
  previousCount,
  onLoadPrevious,
  highlightId,
  onSend,
  onMenuSelect,
}: CommentSheetProps) {
  const [draft, setDraft] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [hiddenCount, setHiddenCount] = useState(0);
  const [openCount, setOpenCount] = useState(0);
  const [wasOpen, setWasOpen] = useState(isOpen);
  const [menu, setMenu] = useState<{ comment: PhotoComment; anchor: DOMRect } | null>(null);
  // 그리는 댓글. 빠지는 줄이 사라질 때까지는 빠지기 전 목록을 그린다
  const [shownComments, setShownComments] = useState(comments);
  const [prevComments, setPrevComments] = useState(comments);
  const [leavingIds, setLeavingIds] = useState<string[]>([]);
  const keyboardHeight = useKeyboardHeight();
  const visibleHeight = useVisibleHeight();
  const isRaised = useKeyboardOpen(isTyping);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 열 때마다 줄이 다시 떠오르도록 목록을 새로 그린다
  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);
    if (isOpen) setOpenCount(openCount + 1);
  }

  if (prevComments !== comments) {
    setPrevComments(comments);
    const kept = new Set(comments.map(({ id }) => id));
    const goneIds = shownComments.filter(({ id }) => !kept.has(id)).map(({ id }) => id);
    if (isOpen && goneIds.length > 0) setLeavingIds(goneIds);
    else setShownComments(comments);
  }

  // 빠지는 줄이 사라지면 남은 줄을 새로 그려 다시 떠오르게 한다
  useEffect(() => {
    if (leavingIds.length === 0) return;
    const timer = setTimeout(() => {
      setLeavingIds([]);
      setShownComments(comments);
      setOpenCount((count) => count + 1);
    }, LEAVE_DURATION);
    return () => clearTimeout(timer);
  }, [leavingIds, comments]);

  const sheetHeight = isRaised ? visibleHeight - RAISED_TOP : SHEET_HEIGHT;
  const newestFirst = [...shownComments].reverse();
  const hasText = draft.trim().length > 0;
  const totalCount = comments.length + previousCount;
  const olderCount = hiddenCount + previousCount;

  // 목록 아래로 가려진 댓글 수
  const measureHidden = () => {
    const list = listRef.current;
    if (!list) return;
    const bottom = list.scrollTop + list.clientHeight;
    const rows = [...list.querySelectorAll('li')];
    setHiddenCount(rows.filter((row) => row.offsetTop + row.offsetHeight > bottom + 1).length);
  };
  useLayoutEffect(measureHidden, [shownComments, sheetHeight, isOpen]);

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!hasText) return;
    onSend(draft.trim());
    setDraft('');
    inputRef.current?.blur();
    listRef.current?.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const showOlder = () => {
    if (hiddenCount === 0) {
      onLoadPrevious();
      return;
    }
    listRef.current?.scrollTo?.({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  };

  const openMenu = (comment: PhotoComment, row: HTMLElement) => {
    if ('vibrate' in navigator) navigator.vibrate(10);
    setMenu({ comment, anchor: row.getBoundingClientRect() });
  };

  const selectMenu = (action: CommentAction) => {
    if (!menu) return;
    setMenu(null);
    onMenuSelect(action, menu.comment);
  };

  return (
    <>
      <PhotoSheet
        isOpen={isOpen}
        // 메뉴가 열려 있으면 Esc는 메뉴만 닫는다
        onClose={menu ? () => setMenu(null) : onClose}
        title={totalCount > 0 ? `댓글 ${totalCount}` : '댓글'}
        keyboardHeight={isRaised ? keyboardHeight : 0}
      >
        <div
          style={{ height: sheetHeight - HEADER_HEIGHT }}
          className="flex flex-col border-t border-white-opacity-100 transition-[height] duration-250 ease-screen"
        >
          <div
            ref={listRef}
            data-sheet-scroll
            onScroll={measureHidden}
            className="relative min-h-0 flex-1 [scrollbar-width:none] overflow-y-auto overscroll-contain"
          >
            {shownComments.length === 0 ? (
              <div className="flex flex-col items-center gap-4 pt-10.25">
                <img src={emptyIcon} alt="" width={40} height={36} />
                <div className="flex flex-col items-center gap-2 text-center">
                  <p className="text-title-month text-white">아직 댓글이 없어요</p>
                  <p className="text-body-s-medium text-grey-400">첫 마디를 남겨 보세요!</p>
                </div>
              </div>
            ) : (
              <ul key={openCount} className="pt-2.25">
                {newestFirst.map((comment) => (
                  <CommentRow
                    key={comment.id}
                    comment={comment}
                    isHighlighted={comment.id === highlightId}
                    isLeaving={leavingIds.includes(comment.id)}
                    onMore={(row) => openMenu(comment, row)}
                  />
                ))}
              </ul>
            )}
            {olderCount > 0 ? (
              <button
                type="button"
                onClick={showOlder}
                className="sticky bottom-0 h-5.5 w-full bg-grey-800 pt-0.5 text-center text-caption-m-medium whitespace-pre text-grey-400"
              >
                {`↓  이전 댓글 ${olderCount}개`}
              </button>
            ) : null}
          </div>
          {/* 키보드가 올라오면 키보드가 아래 여백을 대신한다 */}
          <form
            onSubmit={send}
            className={`shrink-0 bg-grey-900 px-4 pt-2.5 transition-[padding] duration-250 ease-screen ${
              isRaised ? 'pb-1' : 'pb-4.5'
            }`}
          >
            <div className="relative h-12 rounded-3xl border border-white-opacity-100 bg-white-opacity-100">
              <input
                ref={inputRef}
                value={draft}
                onChange={(event) =>
                  setDraft(limitCharacters(event.target.value, MAX_COMMENT_LENGTH))
                }
                onFocus={() => setIsTyping(true)}
                onBlur={() => setIsTyping(false)}
                placeholder="사진에 한마디를 남겨보세요"
                aria-label="댓글 남기기"
                enterKeyHint="send"
                autoComplete="off"
                className="size-full rounded-3xl bg-transparent pr-12 pl-[1.0625rem] text-body-l-semibold text-white outline-none placeholder:text-grey-400"
              />
              <button
                type="submit"
                aria-label="댓글 보내기"
                disabled={!hasText}
                // 누르는 동안 입력이 포커스를 잃어 키보드가 내려가지 않게 한다
                onPointerDown={(event) => event.preventDefault()}
                className={`absolute top-1.25 right-1.75 flex size-9 items-center justify-center rounded-full ${
                  hasText ? 'bg-white text-grey-900' : 'bg-grey-100 text-grey-400'
                }`}
              >
                <ChevronUpIcon />
              </button>
            </div>
          </form>
        </div>
      </PhotoSheet>
      {menu ? (
        <CommentMenu
          comment={menu.comment}
          anchor={menu.anchor}
          onClose={() => setMenu(null)}
          onSelect={selectMenu}
        />
      ) : null}
    </>
  );
}

interface CommentRowProps {
  comment: PhotoComment;
  isHighlighted: boolean;
  /** 지워져 왼쪽으로 빠지는 중인지 (ROM-04n3) */
  isLeaving: boolean;
  /** ⋯를 누르면 이 줄과 함께 불립니다. 메뉴 카드가 줄 자리에 뜹니다. */
  onMore: (row: HTMLElement) => void;
}

function CommentRow({ comment, isHighlighted, isLeaving, onMore }: CommentRowProps) {
  return (
    <li
      className={`relative flex gap-3 px-5 py-2 ${isLeaving ? 'animate-comment-leave' : 'animate-comment-enter'}`}
    >
      {isHighlighted ? (
        <span aria-hidden className="absolute inset-0 animate-comment-highlight" />
      ) : null}
      <CommentContent comment={comment} />
      <button
        type="button"
        aria-label={`${comment.author.name} 댓글 메뉴`}
        aria-haspopup="menu"
        onClick={(event) => onMore(event.currentTarget.closest('li') ?? event.currentTarget)}
        className="relative size-6 shrink-0 text-grey-400"
      >
        <MoreIcon />
      </button>
    </li>
  );
}
