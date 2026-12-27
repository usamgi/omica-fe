import { MoreIcon } from '@/shared/icons';
import { ContextMenu, type ContextMenuItem } from '@/shared/ui/context-menu';

/** 사진 메뉴에서 고를 수 있는 일. 내 사진은 지우고, 남의 사진은 신고하거나 올린 사람을 차단합니다. */
export type PhotoAction = 'delete' | 'report' | 'block';

/** ⋯와 메뉴 사이(px) */
const MENU_GAP = 8;

interface PhotoMenuProps {
  isMine: boolean;
  /** ⋯ 버튼의 화면 자리 */
  anchor: DOMRect;
  /** 막을 누르거나 Esc를 누르면 불립니다. */
  onClose: () => void;
  onSelect: (action: PhotoAction) => void;
}

/**
 * @description 사진 오른쪽 위 ⋯를 누르면 뜨는 메뉴 (ROM-04r1, 04t)
 *
 * @remarks
 * 화면 전체에 막을 덮고 ⋯만 막 위에 밝게 올립니다. 메뉴는 ⋯ 왼쪽 8px에 윗선을 맞춰 붙습니다.
 * 내 사진이면 사진 삭제, 남의 사진이면 신고하기와 차단하기가 있습니다.
 */
export function PhotoMenu({ isMine, anchor, onClose, onSelect }: PhotoMenuProps) {
  const items: ContextMenuItem[] = isMine
    ? [{ label: '사진 삭제', tone: 'danger', onSelect: () => onSelect('delete') }]
    : [
        { label: '신고하기', tone: 'default', onSelect: () => onSelect('report') },
        { label: '차단하기', tone: 'danger', onSelect: () => onSelect('block') },
      ];

  return (
    <div className="fixed inset-0 z-60">
      <div
        aria-hidden
        onClick={onClose}
        className="absolute inset-0 animate-photo-menu-scrim bg-grey-opacity-400"
      />
      <span
        aria-hidden
        style={{ left: anchor.left, top: anchor.top }}
        className="absolute size-6 text-white"
      >
        <MoreIcon />
      </span>
      <ContextMenu
        label="사진 메뉴"
        items={items}
        onClose={onClose}
        style={{ top: anchor.top, right: `calc(100% - ${anchor.left - MENU_GAP}px)` }}
        className="absolute animate-photo-menu"
      />
    </div>
  );
}
