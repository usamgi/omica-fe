import { useQuery } from '@tanstack/react-query';
import { Fragment, useState } from 'react';

import type { ChatLeftView } from '@/services/chat/chat-types';
import { useLoadPreviousChat } from '@/services/chat/use-load-previous-chat';
import { useSendChatMessage } from '@/services/chat/use-send-chat-message';
import { roomsQueries } from '@/services/rooms/queries';
import { useKeyboardHeight } from '@/shared/hooks/use-keyboard-height';
import { useTransitionNavigate } from '@/shared/hooks/use-transition-navigate';
import { toKstDayKey } from '@/shared/lib/date';
import { Dialog } from '@/shared/ui/dialog';
import { TOAST_BOTTOM_OFFSET } from '@/shared/ui/toast/toast-store';
import { useToastBottomOffset } from '@/shared/ui/toast/use-toast-bottom-offset';

import { dayTitle } from './chat-mapper';
import type { ChatMessage, ChatRoom } from './chat-message';
import { ChatComposer } from './ChatComposer';
import { DateDivider, ReadLine } from './ChatDividers';
import { ChatEmpty } from './ChatEmpty';
import { ChatLockBanner } from './ChatLockBanner';
import { ChatMessageMenu } from './ChatMessageMenu';
import { ChatMessageRow } from './ChatMessageRow';
import { ChatScrollToLatestButton } from './ChatScrollToLatestButton';
import { useChatModeration } from './use-chat-moderation';
import { useChatScroll } from './use-chat-scroll';
import { useReportSeen } from './use-report-seen';

const LOCK_BANNER_HEIGHT = 74;
const DATE_DIVIDER_HEIGHT = 40;

interface ChatConversationProps {
  roomId: string;
  room: ChatRoom;
  /** 아래에 더 읽을 대화가 있을 때 맨 아래에 닿으면 불립니다. */
  onLoadNewer: () => void;
  /** 뒤로 가기로 돌아왔을 때 이어서 볼 자리. 새로 들어왔으면 `undefined` */
  restoredView: Omit<ChatLeftView, 'page'> | undefined;
  /** 화면을 떠날 때 그 순간의 자리로 불립니다. */
  onLeave: (view: Omit<ChatLeftView, 'page'>) => void;
}

/** 읽어 온 대화와 입력창. 메시지를 보내고, 꾹 눌러 신고하거나 차단합니다. */
export function ChatConversation({
  roomId,
  room,
  onLoadNewer,
  restoredView,
  onLeave,
}: ChatConversationProps) {
  const transitionNavigate = useTransitionNavigate();
  useToastBottomOffset(TOAST_BOTTOM_OFFSET.chatComposer);
  const keyboardHeight = useKeyboardHeight();
  const { data: missions } = useQuery(roomsQueries.missions(roomId));
  const { mutate: sendMessage } = useSendChatMessage(roomId);
  const loadPrevious = useLoadPreviousChat(roomId);
  const reportSeen = useReportSeen(roomId, room.lastReadId);
  const [seenId, setSeenId] = useState(restoredView?.seenId ?? 0);
  const { menu, openMenu, closeMenu, selectMenu, dialogProps } = useChatModeration(roomId);

  const { days, isTodayLocked } = room;
  const firstId = days[0]?.messages[0].id;
  const lastId = days.at(-1)?.messages.at(-1)?.id;
  const today = toKstDayKey(new Date().getTime());
  const isTodayQuiet = !room.hasNext && days.length > 0 && days.at(-1)?.date !== today;

  const readId = Math.max(seenId, room.lastReadId);
  const hasUnreadBelow =
    room.hasUnreadNext ||
    days.some(({ messages }) => messages.some(({ id, isMine }) => !isMine && id > readId));

  const { scrollerRef, contentRef, isAwayFromLatest, onScroll, scrollToBottom } = useChatScroll({
    firstId,
    lastId,
    hasNext: room.hasNext,
    startId: room.photoStartId,
    restoredTop: restoredView?.scrollTop,
    pinnedHeight: DATE_DIVIDER_HEIGHT + (isTodayLocked ? LOCK_BANNER_HEIGHT : 0),
    onReachTop: () => {
      if (room.hasPrevious && firstId !== undefined && !loadPrevious.isPending) {
        loadPrevious.mutate(firstId);
      }
    },
    onReachBottom: () => {
      if (room.hasNext) onLoadNewer();
    },
    onSeen: (messageId) => {
      reportSeen(messageId);
      setSeenId((current) => Math.max(current, messageId));
    },
    onLeave: (scrollTop) => onLeave({ scrollTop, seenId }),
  });

  const shoot = () => transitionNavigate('/camera');

  const openPhoto = ({ photo, lock }: ChatMessage) => {
    if (lock === 'today') shoot();
    else if (photo) transitionNavigate(`/groups/${roomId}/photos/${photo.date}/${photo.id}`);
  };

  const send = (text: string, onFail: () => void) => {
    scrollToBottom();
    sendMessage(text, { onError: onFail });
  };

  return (
    <>
      <div
        ref={scrollerRef}
        onScroll={onScroll}
        className="flex min-h-0 flex-1 [scrollbar-width:none] flex-col overflow-y-auto overscroll-contain [overflow-anchor:none] [&::-webkit-scrollbar]:hidden"
      >
        {isTodayLocked ? <ChatLockBanner onShoot={shoot} /> : null}
        {days.length === 0 ? <ChatEmpty /> : null}
        <div ref={contentRef} className="flex flex-col gap-3.5 px-4">
          {days.map((day) => (
            <section key={day.date} aria-label={day.title} className="flex flex-col gap-3.5">
              <DateDivider title={day.title} hasBanner={isTodayLocked} />
              {day.messages.map((message) => (
                <Fragment key={message.id}>
                  {message.isFirstUnread ? <ReadLine /> : null}
                  <ChatMessageRow message={message} onOpenPhoto={openPhoto} onOpenMenu={openMenu} />
                </Fragment>
              ))}
            </section>
          ))}
          {isTodayQuiet ? (
            <DateDivider
              title={dayTitle(today, missions?.find(({ isToday }) => isToday)?.word)}
              hasBanner={isTodayLocked}
            />
          ) : null}
        </div>
        <div className="h-4 shrink-0" />
      </div>
      <div
        className="relative shrink-0 bg-white"
        style={{ paddingBottom: `max(env(safe-area-inset-bottom), ${keyboardHeight}px)` }}
      >
        {isAwayFromLatest || hasUnreadBelow ? (
          <ChatScrollToLatestButton hasUnread={hasUnreadBelow} onClick={scrollToBottom} />
        ) : null}
        <ChatComposer onSend={send} />
      </div>
      {menu ? (
        <ChatMessageMenu
          message={menu.message}
          anchor={menu.anchor}
          onClose={closeMenu}
          onSelect={(action) => selectMenu(action, menu.message)}
        />
      ) : null}
      <Dialog {...dialogProps} />
    </>
  );
}
