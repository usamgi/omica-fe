import { ChatIcon } from '@/shared/icons';

interface ChatFloatingButtonProps {
  hasUnread: boolean;
  onClick: () => void;
}

/** 그룹 상세 오른쪽 아래에 늘 떠 있는 채팅 버튼. 안 읽은 메시지가 있으면 점을 붙입니다. */
export function ChatFloatingButton({ hasUnread, onClick }: ChatFloatingButtonProps) {
  return (
    <button
      type="button"
      aria-label={hasUnread ? '그룹 채팅, 안 읽은 메시지 있음' : '그룹 채팅'}
      onClick={onClick}
      className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-10 flex size-16 items-center justify-center rounded-full bg-white text-salmon-500 shadow-400"
    >
      <ChatIcon className="size-9" />
      {hasUnread ? (
        <span className="absolute top-3.75 left-10.5 size-2 rounded-full bg-red-500 ring-2 ring-white" />
      ) : null}
    </button>
  );
}
