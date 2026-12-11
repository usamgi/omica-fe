import { useRef, type KeyboardEvent } from 'react';

import { MoreIcon } from '@/shared/icons';
import { useCloseOnEscape } from '@/shared/lib/use-close-on-escape';
import { useFocusTrap } from '@/shared/lib/use-focus-trap';

import { CommentContent } from './CommentContent';
import type { PhotoComment } from './group-photo';

/** 댓글 메뉴에서 고를 수 있는 일. 내 댓글은 지우고, 남의 댓글은 신고하거나 쓴 사람을 차단합니다. */
export type CommentAction = 'delete' | 'report' | 'block';

/**
 * 카드가 댓글 줄보다 위아래로 이만큼(px) 커집니다. 안 여백이 위아래 6px씩 늘고 이름 줄과 글 사이가 2px 벌어져,
 * 64px 줄이 78px 카드가 됩니다.
 */
const CARD_GROW = 7;
/** 카드와 메뉴 사이(px). 메뉴가 화면 아래 끝과도 이만큼 떨어집니다. */
const MENU_GAP = 8;
/** 메뉴 칸 하나 24px, 칸 사이 16px, 안 여백 위아래 16px */
const menuHeight = (count: number) => count * 24 + (count - 1) * 16 + 32;

const MENU_ITEMS: Record<'mine' | 'others', { action: CommentAction; label: string }[]> = {
  mine: [{ action: 'delete', label: '삭제하기' }],
  others: [
    { action: 'report', label: '신고하기' },
    { action: 'block', label: '차단하기' },
  ],
};

interface CommentMenuProps {
  comment: PhotoComment;
  /** ⋯를 누른 댓글 줄의 화면 자리 */
  anchor: DOMRect;
  /** 막을 누르거나 Esc를 누르면 불립니다. */
  onClose: () => void;
  onSelect: (action: CommentAction) => void;
}

/**
 * @description 댓글 ⋯를 누르면 뜨는 메뉴 (ROM-04n2, 04u)
 *
 * @remarks
 * 댓글 시트 위에 막을 한 번 더 덮고, 고른 댓글만 회색 카드로 막 위에 띄웁니다. 메뉴는 카드 오른쪽 끝에 맞춰 카드 아래 8px에 붙고, 아래 자리가 모자라면 카드 위로 펼칩니다.
 * 내 댓글이면 삭제하기, 남의 댓글이면 신고하기와 차단하기가 있습니다.
 * 열리면 첫 항목에 포커스가 가고, 위아래 방향키로 항목을 옮기며 끝에서는 반대쪽 끝으로 돕니다. Home과 End는 처음과 끝 항목으로 갑니다.
 */
export function CommentMenu({ comment, anchor, onClose, onSelect }: CommentMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const items = MENU_ITEMS[comment.isMine ? 'mine' : 'others'];

  useFocusTrap(true, menuRef);
  useCloseOnEscape(true, onClose);

  const moveFocus = (event: KeyboardEvent<HTMLDivElement>) => {
    const buttons = [...event.currentTarget.querySelectorAll<HTMLElement>('[role=menuitem]')];
    const current = buttons.indexOf(document.activeElement as HTMLElement);
    const last = buttons.length - 1;
    const next = {
      ArrowDown: current < last ? current + 1 : 0,
      ArrowUp: current > 0 ? current - 1 : last,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    buttons[next].focus();
  };

  const cardTop = anchor.top - CARD_GROW;
  const cardBottom = anchor.bottom + CARD_GROW;
  const opensUp = cardBottom + MENU_GAP + menuHeight(items.length) > window.innerHeight - MENU_GAP;

  return (
    <div className="fixed inset-0 z-60">
      {/* 나머지 줄은 바로 45%로 흐려진다 */}
      <div aria-hidden onClick={onClose} className="absolute inset-0 bg-grey-opacity-400" />
      <div
        aria-hidden
        style={{ top: cardTop }}
        className="absolute inset-x-2 flex animate-comment-lift gap-3 rounded-2xl bg-grey-700 px-3 py-3.5 [&_p+p]:mt-0.5"
      >
        <CommentContent comment={comment} />
        <span className="relative size-6 shrink-0 text-grey-400">
          <MoreIcon />
        </span>
      </div>
      <div
        ref={menuRef}
        role="menu"
        aria-label={`${comment.author.name} 댓글 메뉴`}
        onKeyDown={moveFocus}
        style={
          opensUp
            ? { bottom: window.innerHeight - cardTop + MENU_GAP }
            : { top: cardBottom + MENU_GAP }
        }
        className={`absolute right-2 flex w-22 animate-comment-menu flex-col items-start gap-4 rounded-[1.25rem] bg-grey-800 p-4 shadow-500 ${
          opensUp ? 'origin-bottom-right' : 'origin-top-right'
        }`}
      >
        {items.map(({ action, label }) => (
          <button
            key={action}
            type="button"
            role="menuitem"
            onClick={() => onSelect(action)}
            className={`text-body-l-semibold whitespace-nowrap ${
              action === 'report' ? 'text-white' : 'text-salmon-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
