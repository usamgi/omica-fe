import { ContextMenu } from '@/shared/ui/context-menu';

import type { ChatMessage } from './chat-message';
import { ChatMessageRow } from './ChatMessageRow';
import { placeMenu } from './menu-position';

export type ChatMessageAction = 'report' | 'block';

interface ChatMessageMenuProps {
  message: ChatMessage;
  /** 꾹 누른 줄의 화면 자리 */
  anchor: DOMRect;
  /** 막을 누르거나 Esc를 누르면 불립니다. */
  onClose: () => void;
  onSelect: (action: ChatMessageAction) => void;
}

/** 꾹 누른 메시지만 막 위에 띄우고, 신고하기와 차단하기를 보입니다. 메뉴는 메시지 아래에 두고, 자리가 모자라면 위로 펼칩니다. */
export function ChatMessageMenu({ message, anchor, onClose, onSelect }: ChatMessageMenuProps) {
  const { top, opensUp } = placeMenu(anchor, window.innerHeight);

  return (
    <div className="fixed inset-0 z-40">
      <div
        aria-hidden
        onClick={onClose}
        className="absolute inset-0 animate-photo-menu-scrim bg-grey-opacity-400"
      />
      <div inert className="absolute inset-x-4" style={{ top: anchor.top }}>
        <ChatMessageRow
          message={message}
          onOpenPhoto={() => undefined}
          onOpenMenu={() => undefined}
        />
      </div>
      <ContextMenu
        label={`${message.senderName} 메시지 메뉴`}
        items={[
          { label: '신고하기', tone: 'default', onSelect: () => onSelect('report') },
          { label: '차단하기', tone: 'danger', onSelect: () => onSelect('block') },
        ]}
        onClose={onClose}
        style={{ top }}
        className={`absolute left-14 animate-comment-menu ${opensUp ? 'origin-bottom-left' : 'origin-top-left'}`}
      />
    </div>
  );
}
