import { useRef, type CSSProperties, type KeyboardEvent } from 'react';

import { useCloseOnEscape } from '@/shared/lib/use-close-on-escape';
import { useFocusTrap } from '@/shared/lib/use-focus-trap';

export interface ContextMenuItem {
  label: string;
  /** 지우기·차단처럼 되돌리기 어려운 일은 `danger`로 붉게 씁니다. */
  tone: 'default' | 'danger';
  onSelect: () => void;
}

interface ContextMenuProps {
  /** 화면 낭독기가 읽는 메뉴 이름 */
  label: string;
  items: ContextMenuItem[];
  /** Esc를 누르면 불립니다. */
  onClose: () => void;
  /** 메뉴 자리. 부모가 `fixed`나 `absolute`로 잡습니다. */
  style: CSSProperties;
  /** 자리와 나타나는 움직임 */
  className: string;
}

/**
 * @description 사진 상세의 메뉴 상자. 댓글 메뉴(ROM-04n2, 04u)와 사진 메뉴(ROM-04r1, 04t)가 함께 씁니다.
 *
 * @remarks
 * 폭은 글 길이를 따릅니다. 열리면 첫 항목에 포커스가 가고, 위아래 방향키로 항목을 옮기며 끝에서는 반대쪽 끝으로 돕니다. Home과 End는 처음과 끝 항목으로 갑니다.
 */
export function ContextMenu({ label, items, onClose, style, className }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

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

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label={label}
      onKeyDown={moveFocus}
      style={style}
      className={`flex flex-col items-start gap-4 rounded-[1.25rem] bg-grey-800 p-4 shadow-500 ${className}`}
    >
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          role="menuitem"
          onClick={item.onSelect}
          className={`text-body-l-semibold whitespace-nowrap ${
            item.tone === 'danger' ? 'text-salmon-600' : 'text-white'
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
