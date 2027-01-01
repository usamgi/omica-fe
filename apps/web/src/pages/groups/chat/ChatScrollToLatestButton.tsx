import { ChevronLeftIcon } from '@/shared/icons';

interface ChatScrollToLatestButtonProps {
  hasUnread: boolean;
  onClick: () => void;
}

/** 지난 대화를 보거나 아래에 안 읽은 메시지가 있는 동안 입력창 위에 떠 있는 버튼. 안 읽은 메시지가 있으면 점을 붙입니다. */
export function ChatScrollToLatestButton({ hasUnread, onClick }: ChatScrollToLatestButtonProps) {
  return (
    <button
      type="button"
      aria-label={hasUnread ? '최신 메시지로 이동, 안 읽은 메시지 있음' : '최신 메시지로 이동'}
      // 누르는 동안 입력이 포커스를 잃어 키보드가 내려가지 않게 한다
      onPointerDown={(event) => event.preventDefault()}
      onClick={onClick}
      className="absolute right-4 bottom-[calc(100%+0.75rem)] z-10 flex size-11 items-center justify-center rounded-full bg-white text-grey-1000 shadow-400"
    >
      <ChevronLeftIcon className="size-6 -rotate-90" />
      {hasUnread ? (
        <span className="absolute top-0.75 left-8.25 size-2 rounded-full bg-red-500 ring-2 ring-white" />
      ) : null}
    </button>
  );
}
