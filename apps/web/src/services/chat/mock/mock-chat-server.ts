import type { ChatCursor, ChatMessageResponse, ChatPageResponse } from '@/services/chat/chat-types';
import type { MemberSummaryResponse } from '@/services/photos/photo-types';
import me from '@/pages/home/mock/photos/me.jpg';
import minji from '@/pages/home/mock/photos/minji.jpg';
import sangeun from '@/pages/home/mock/photos/sangeun.jpg';
import yujin from '@/pages/home/mock/photos/yujin.jpg';
import { DAY_MS, MINUTE_MS, toKstDayKey } from '@/shared/lib/date';

const PAGE_SIZE = 30;
/** 안 읽은 첫 메시지 위로 함께 주는 메시지 수. 서버와 같습니다. */
const CONTEXT_SIZE = 5;
const REPLY_DELAY_MS = 3_000;

const YUJIN: MemberSummaryResponse = {
  memberId: 'yujin',
  nickname: '유진',
  profileImageUrl: yujin,
};
const SANGEUN: MemberSummaryResponse = {
  memberId: 'sangeun',
  nickname: '상은',
  profileImageUrl: sangeun,
};
const JIU: MemberSummaryResponse = { memberId: 'jiu', nickname: '지우', profileImageUrl: null };
const ME: MemberSummaryResponse = { memberId: 'me', nickname: '셀린', profileImageUrl: me };

const now = Date.now();
const dayKey = (daysAgo: number) => toKstDayKey(now - daysAgo * DAY_MS);
/** 며칠 전 한국 시간의 시각. 오늘 시각이 아직 오지 않았으면 지금보다 조금 앞으로 당깁니다. */
const at = (daysAgo: number, time: string) =>
  new Date(
    Math.min(Date.parse(`${dayKey(daysAgo)}T${time}:00+09:00`), now - MINUTE_MS),
  ).toISOString();

const KEYWORDS: Record<string, string> = {
  [dayKey(3)]: '계단',
  [dayKey(2)]: '노랑',
  [dayKey(1)]: '붕어빵',
  [dayKey(0)]: '하늘',
};

function photoOf(owner: MemberSummaryResponse, daysAgo: number, thumbnailUrl: string | null) {
  return {
    photoId: `${owner.memberId}-${daysAgo}`,
    ownerId: owner.memberId,
    ownerName: owner.nickname,
    thumbnailUrl,
    missionDate: dayKey(daysAgo),
  };
}

const YESTERDAY_YUJIN = photoOf(YUJIN, 1, minji);
const YESTERDAY_ME = photoOf(ME, 1, me);
const TODAY_SANGEUN = photoOf(SANGEUN, 0, sangeun);
/** 내가 그룹에 들어오기 전 사진이라 서버가 주소를 주지 않습니다. */
const BEFORE_JOINED_SANGEUN = photoOf(SANGEUN, 14, null);

type Draft = Partial<ChatMessageResponse> &
  Pick<ChatMessageResponse, 'type' | 'sender' | 'content' | 'createdAt'>;

/** 스크롤해서 이전 대화를 더 읽는 것을 보려고 채우는 지난 대화 */
const SMALL_TALK: Draft[] = Array.from({ length: 40 }, (_, index) => ({
  type: 'TEXT',
  sender: [YUJIN, SANGEUN, ME, JIU][Math.floor(index / 2) % 4],
  content:
    index % 5 === 0 ? '오늘 키워드 은근 어렵지 않아? 나는 아직도 못 찍었어' : '나도 찾는 중!',
  createdAt: at(3, `${String(9 + Math.floor(index / 6)).padStart(2, '0')}:${10 + (index % 6)}`),
}));

const DRAFTS: Draft[] = [
  ...SMALL_TALK,
  // 내가 안 올린 지난 날짜의 사진은 계속 잠겨 있다
  {
    type: 'PHOTO',
    sender: SANGEUN,
    content: null,
    photo: photoOf(SANGEUN, 2, sangeun),
    locked: true,
    createdAt: at(2, '14:02'),
  },
  {
    type: 'REPLY',
    sender: YUJIN,
    content: null,
    photo: photoOf(SANGEUN, 2, sangeun),
    locked: true,
    createdAt: at(2, '14:10'),
  },
  { type: 'TEXT', sender: null, content: '저는 먼저 나가 볼게요', createdAt: at(2, '18:00') },
  {
    type: 'PHOTO',
    sender: YUJIN,
    content: '팥이 최고지',
    photo: YESTERDAY_YUJIN,
    createdAt: at(1, '12:12'),
  },
  {
    type: 'REPLY',
    sender: SANGEUN,
    content: '붕어빵 어디서 샀어?',
    photo: YESTERDAY_YUJIN,
    createdAt: at(1, '12:20'),
  },
  { type: 'TEXT', sender: YUJIN, content: '역 앞 포장마차!', createdAt: at(1, '12:21') },
  { type: 'TEXT', sender: YUJIN, content: '3개 2천원', createdAt: at(1, '12:21') },
  { type: 'PHOTO', sender: ME, content: null, photo: YESTERDAY_ME, createdAt: at(1, '15:12') },
  {
    type: 'REACTION',
    sender: SANGEUN,
    content: '😍',
    photo: YESTERDAY_ME,
    createdAt: at(1, '15:20'),
  },
  {
    type: 'REPLY',
    sender: ME,
    content: '나는 슈크림파',
    photo: YESTERDAY_YUJIN,
    createdAt: at(1, '15:31'),
  },
  {
    type: 'REACTION',
    sender: ME,
    content: '🔥',
    photo: YESTERDAY_YUJIN,
    createdAt: at(1, '15:32'),
  },
  {
    type: 'REPLY',
    sender: JIU,
    content: '이 사진 너무 귀엽다',
    photoDeleted: true,
    createdAt: at(1, '16:00'),
  },
  { type: 'PHOTO', sender: JIU, content: null, photoDeleted: true, createdAt: at(1, '16:01') },
  { type: 'TEXT', sender: SANGEUN, content: null, deleted: true, createdAt: at(1, '21:43') },
  { type: 'TEXT', sender: ME, content: '이번 주말에 다 같이 보자!', createdAt: at(0, '00:05') },
  // 여기부터 안 읽은 메시지
  {
    type: 'PHOTO',
    sender: SANGEUN,
    content: null,
    photo: TODAY_SANGEUN,
    locked: true,
    createdAt: at(0, '08:12'),
  },
  {
    type: 'REPLY',
    sender: YUJIN,
    content: null,
    photo: TODAY_SANGEUN,
    locked: true,
    createdAt: at(0, '08:30'),
  },
  {
    type: 'REACTION',
    sender: JIU,
    content: null,
    photo: TODAY_SANGEUN,
    locked: true,
    createdAt: at(0, '08:31'),
  },
  { type: 'TEXT', sender: YUJIN, content: '좋아 토요일 어때?', createdAt: at(0, '08:40') },
  { type: 'TEXT', sender: YUJIN, content: '나 오후에 시간 돼', createdAt: at(0, '08:41') },
  {
    type: 'REPLY',
    sender: YUJIN,
    content: null,
    photo: BEFORE_JOINED_SANGEUN,
    locked: true,
    createdAt: at(0, '08:50'),
  },
  {
    type: 'REACTION',
    sender: JIU,
    content: null,
    photo: BEFORE_JOINED_SANGEUN,
    locked: true,
    createdAt: at(0, '08:51'),
  },
];
const UNREAD_SIZE = 7;

function toMessage(draft: Draft, index: number): ChatMessageResponse {
  return {
    messageId: index + 1,
    mine: draft.sender?.memberId === ME.memberId,
    photo: null,
    photoDeleted: false,
    locked: false,
    deleted: false,
    ...draft,
  };
}

let messages = DRAFTS.map(toMessage);
let lastReadMessageId = messages.length - UNREAD_SIZE;

function append(draft: Draft) {
  const message = toMessage(draft, messages.length);
  messages = [...messages, message];
  return message;
}

/** 주소에 `?chat=empty`를 붙이면 대화가 없는 그룹, `?chat=open`이면 오늘 사진을 올린 그룹처럼 답합니다. */
function currentCase() {
  return new URLSearchParams(window.location.search).get('chat');
}

function visibleMessages() {
  if (currentCase() === 'empty') return [];
  if (currentCase() !== 'open') return messages;
  return messages.map((message) =>
    message.locked && message.photo?.missionDate === dayKey(0)
      ? {
          ...message,
          locked: false,
          content: { TEXT: null, PHOTO: null, REPLY: '구름 예쁘다', REACTION: '😍' }[message.type],
        }
      : message,
  );
}

function unreadCount() {
  return visibleMessages().filter(({ messageId, mine }) => !mine && messageId > lastReadMessageId)
    .length;
}

function rangeOf(all: ChatMessageResponse[], { beforeId, afterId }: ChatCursor) {
  if (beforeId !== undefined) {
    const end = all.findIndex(({ messageId }) => messageId >= beforeId);
    return { start: Math.max(0, end - PAGE_SIZE), end };
  }
  const anchor = afterId ?? lastReadMessageId;
  const next = all.findIndex(({ messageId }) => messageId > anchor);
  if (afterId !== undefined) {
    const start = next < 0 ? all.length : next;
    return { start, end: Math.min(all.length, start + PAGE_SIZE) };
  }
  const start = Math.max(0, next < 0 ? all.length - PAGE_SIZE : next - CONTEXT_SIZE);
  return { start, end: Math.min(all.length, start + PAGE_SIZE) };
}

export async function servFetchChatMessages(
  _roomId: string,
  cursor: ChatCursor,
): Promise<ChatPageResponse> {
  const all = visibleMessages();
  const { start, end } = rangeOf(all, cursor);
  const page = all.slice(start, end);
  const dates = new Set(page.map(({ createdAt }) => toKstDayKey(Date.parse(createdAt))));

  return {
    roomName: '우3기',
    memberCount: 4,
    messages: page,
    days: [...dates].map((date) => ({ date, keyword: KEYWORDS[date] ?? null })),
    lastReadMessageId: all.length > 0 ? lastReadMessageId : null,
    unreadCount: unreadCount(),
    todayLocked: currentCase() !== 'open',
    hasPrevious: start > 0,
    hasNext: end < all.length,
  };
}

/** 보내고 3초 뒤 친구가 답해, 새 메시지를 확인해 붙이는 것을 볼 수 있습니다. */
export async function servSendChatMessage(_roomId: string, content: string) {
  const sent = append({ type: 'TEXT', sender: ME, content, createdAt: new Date().toISOString() });
  lastReadMessageId = sent.messageId;
  setTimeout(
    () =>
      append({
        type: 'TEXT',
        sender: YUJIN,
        content: '좋아!',
        createdAt: new Date().toISOString(),
      }),
    REPLY_DELAY_MS,
  );
  return sent;
}

export async function servReadChat(_roomId: string, messageId: number) {
  lastReadMessageId = Math.max(lastReadMessageId, messageId);
}

export async function servFetchChatUnreadCount() {
  return { unreadCount: unreadCount() };
}
