import type { ReactNode } from 'react';

import { Avatar } from '@/shared/ui/avatar';

import { DELETED_PHOTO_TEXT, type ChatLock, type ChatMessage } from './chat-message';
import { ChatPhotoThumb } from './ChatPhotoThumb';
import { useLongPress } from './use-long-press';

const LOCKED_TEXTS: Record<'photo' | 'reply', Record<ChatLock, string>> = {
  photo: {
    today: '사진을 올리면 볼 수 있어요',
    past: '사진을 올리지 않은 날이라 볼 수 없어요',
    beforeJoined: '입장하기 전 사진이에요',
  },
  reply: {
    today: '사진을 올리면 메시지를 볼 수 있어요',
    past: '사진을 올리지 않은 날이라 볼 수 없어요',
    beforeJoined: '입장하기 전 사진의 메시지예요',
  },
};

const BUBBLE = 'rounded-[1.1875rem] px-3.5 py-2.25 text-left text-body-s-medium';
const BUBBLE_TONES = {
  mine: 'bg-salmon-600 text-white',
  other: 'bg-white text-grey-900',
  mineCaption: 'bg-salmon-200 text-red-500',
  otherCaption: 'bg-grey-100 text-grey-900',
  notice: 'bg-grey-100 text-grey-400',
  lockedReply: 'bg-white text-grey-400',
} as const;

function bubbleClass(tone: keyof typeof BUBBLE_TONES, isMine: boolean) {
  return `${BUBBLE} ${isMine ? 'rounded-tr-md' : 'rounded-tl-md'} ${BUBBLE_TONES[tone]}`;
}

interface ChatMessageRowProps {
  message: ChatMessage;
  /** 사진이나 잠긴 안내를 누르면 불립니다. */
  onOpenPhoto: (message: ChatMessage) => void;
  /** 신고하거나 차단할 수 있는 메시지를 꾹 누르면 그 줄의 화면 자리와 함께 불립니다. */
  onOpenMenu: (message: ChatMessage, anchor: DOMRect) => void;
}

/** 내 메시지와 안내 줄, 내용이 가려진 메시지, 나간 사람의 메시지는 신고하거나 차단할 것이 없습니다. */
function hasMenu({ isMine, kind, lock, senderId }: ChatMessage) {
  return !isMine && kind !== 'notice' && lock === null && senderId !== null;
}

/**
 * @description 대화 한 줄. 친구는 프로필과 함께 왼쪽, 나는 오른쪽에 놓입니다.
 *
 * @remarks `data-message-id`로 어디까지 보였는지 셉니다(`useChatScroll`).
 */
export function ChatMessageRow({ message, onOpenPhoto, onOpenMenu }: ChatMessageRowProps) {
  const { isMine, isContinued, senderName } = message;
  const longPress = useLongPress((element) => {
    const row = element.closest('[data-message-id]');
    if (row && hasMenu(message)) onOpenMenu(message, row.getBoundingClientRect());
  });

  return (
    <div data-message-id={message.id} className={`flex ${isMine ? 'justify-end' : 'gap-2'}`}>
      {isMine ? null : isContinued ? (
        <span className="w-8 shrink-0" />
      ) : (
        <Avatar name={senderName} src={message.avatarUrl} className="size-8 text-body-s-semibold" />
      )}
      <div
        {...longPress}
        className={`flex min-w-0 flex-col gap-1 select-none [-webkit-touch-callout:none] ${isMine ? 'items-end' : 'items-start'}`}
      >
        {isMine || isContinued ? null : (
          <p className="text-caption-m-medium text-grey-500">{senderName}</p>
        )}
        <MessageBody message={message} onOpenPhoto={() => onOpenPhoto(message)} />
      </div>
    </div>
  );
}

function MessageBody({ message, onOpenPhoto }: { message: ChatMessage; onOpenPhoto: () => void }) {
  const { kind, isMine, text, photo, lock } = message;
  const lockedText =
    lock && (kind === 'photo' || kind === 'reply') ? LOCKED_TEXTS[kind][lock] : null;

  if (kind === 'text' || kind === 'notice') {
    const tone = kind === 'notice' ? 'notice' : isMine ? 'mine' : 'other';
    return (
      <WithTime message={message}>
        <Bubble tone={tone} isMine={isMine}>
          {text}
        </Bubble>
      </WithTime>
    );
  }

  if (kind === 'reaction') {
    return (
      <WithTime message={message}>
        <div className="relative">
          {photo ? (
            <ChatPhotoThumb photo={photo} size="s" lock={lock} onClick={onOpenPhoto} />
          ) : null}
          {text ? (
            <span className="pointer-events-none absolute -right-2.25 -bottom-2.5 flex size-8 items-center justify-center text-[1.5rem] leading-none">
              {text}
            </span>
          ) : null}
        </div>
      </WithTime>
    );
  }

  const thumb = photo ? (
    <ChatPhotoThumb
      photo={photo}
      size={kind === 'photo' ? 'm' : 's'}
      lock={lock}
      onClick={onOpenPhoto}
    />
  ) : (
    <Bubble tone="notice" isMine={isMine}>
      {DELETED_PHOTO_TEXT}
    </Bubble>
  );

  if (!text && !lockedText) return <WithTime message={message}>{thumb}</WithTime>;

  const captionTone = isMine ? 'mineCaption' : 'otherCaption';
  const replyTone = isMine ? 'mine' : 'other';
  const lockedTone = kind === 'reply' && lock === 'today' ? 'lockedReply' : 'notice';

  return (
    <div
      className={`flex flex-col ${kind === 'photo' || isMine ? 'gap-1.5' : 'gap-1'} ${isMine ? 'items-end' : 'items-start'}`}
    >
      {thumb}
      <WithTime message={message}>
        {lockedText ? (
          <button
            type="button"
            disabled={lock === 'beforeJoined'}
            onClick={onOpenPhoto}
            className={`${bubbleClass(lockedTone, isMine)} max-w-65 text-balance break-keep`}
          >
            {lockedText}
          </button>
        ) : (
          <Bubble tone={kind === 'photo' ? captionTone : replyTone} isMine={isMine}>
            {text}
          </Bubble>
        )}
      </WithTime>
    </div>
  );
}

interface BubbleProps {
  tone: keyof typeof BUBBLE_TONES;
  isMine: boolean;
  children: ReactNode;
}

function Bubble({ tone, isMine, children }: BubbleProps) {
  return (
    <p className={`${bubbleClass(tone, isMine)} max-w-60 wrap-anywhere whitespace-pre-wrap`}>
      {children}
    </p>
  );
}

function WithTime({ message, children }: { message: ChatMessage; children: ReactNode }) {
  const gap = message.kind === 'reaction' ? 'gap-2.5' : 'gap-1.5';

  return (
    <div className={`flex items-end ${gap} ${message.isMine ? 'flex-row-reverse' : ''}`}>
      {children}
      {message.timeText ? (
        <span className="shrink-0 text-caption-s-medium text-grey-400">{message.timeText}</span>
      ) : null}
    </div>
  );
}
