import { ChatIcon } from '@/shared/icons';

/** 나눈 대화가 하나도 없을 때의 안내 */
export function ChatEmpty() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 text-center">
      <span className="flex size-18 items-center justify-center rounded-full bg-grey-100 text-grey-1000">
        <ChatIcon className="size-8" />
      </span>
      <p className="mt-5 text-title-month text-grey-900">아직 나눈 대화가 없어요</p>
      <p className="mt-2 text-body-s-medium break-keep text-text-secondary">
        친구 사진에 반응을 남기거나 메시지를 보내 보세요
      </p>
    </div>
  );
}
