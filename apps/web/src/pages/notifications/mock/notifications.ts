import type { AppNotification } from '@/pages/notifications/notification-types';

import avatar3 from './photos/avatar-3.jpg';
import avatar1 from './photos/avatar-1.jpg';
import avatar2 from './photos/avatar-2.jpg';
import skyBubble from './photos/sky-bubble.jpg';
import skySunset from './photos/sky-sunset.jpg';
import skyWindow from './photos/sky-window.jpg';

const GROUP_NAME = '대학 친구들';
/** 그룹 목(`@/pages/groups/mock`)의 대학 친구들. 누르면 그 그룹 목의 사진으로 가도록 날짜와 사진도 그 목에 있는 것을 가리킵니다. */
const GROUP_ID = 'college';
/** 대학 친구들에서 내가 사진을 올린 날 */
const MY_PHOTO = { photoDate: '2026-11-24', photoId: 'me' } as const;

/** 지금부터 `minutes`분 전 */
function minutesAgo(minutes: number) {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

/** `days`일 전 `hour`시 */
function daysAgoAt(days: number, hour: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
}

/** 어제와 그 전 알림. 찍기 전과 찍은 후에 같습니다(NOT-01c). */
const PAST: AppNotification[] = [
  {
    id: 'yesterday-upload',
    ...{ photoDate: '2026-11-23', photoId: 'chaewon' },
    kind: 'upload',
    actorName: '하람',
    actorAvatarUrl: avatar1,
    groupName: GROUP_NAME,
    groupId: GROUP_ID,
    word: '구름',
    photoUrl: skySunset,
    createdAt: daysAgoAt(1, 18),
    isRead: true,
  },
  {
    id: 'yesterday-join',
    kind: 'join',
    actorName: '하람',
    actorAvatarUrl: avatar1,
    groupName: GROUP_NAME,
    groupId: GROUP_ID,
    createdAt: daysAgoAt(1, 9),
    isRead: true,
  },
  {
    id: 'past-upload',
    ...{ photoDate: '2026-11-24', photoId: 'chaewon' },
    kind: 'upload',
    actorName: '하람',
    actorAvatarUrl: avatar1,
    groupName: GROUP_NAME,
    groupId: GROUP_ID,
    word: '바람',
    photoUrl: skySunset,
    createdAt: daysAgoAt(3, 20),
    isRead: true,
  },
  {
    id: 'past-join',
    kind: 'join',
    actorName: '서현',
    actorAvatarUrl: avatar1,
    groupName: GROUP_NAME,
    groupId: GROUP_ID,
    createdAt: daysAgoAt(13, 12),
    isRead: true,
  },
];

const TODAY_UPLOADS: AppNotification[] = [
  {
    id: 'today-upload-jisu',
    ...{ photoDate: '2026-11-26', photoId: 'chaewon' },
    kind: 'upload',
    actorName: '지수',
    actorAvatarUrl: avatar1,
    groupName: GROUP_NAME,
    groupId: GROUP_ID,
    word: '하늘',
    photoUrl: skySunset,
    createdAt: minutesAgo(0),
    isRead: false,
  },
];

/** 오늘 찍기 전 알림. 친구 업로드와 새 멤버만 옵니다(NOT-01). */
const BEFORE_SHOOT: AppNotification[] = [
  ...TODAY_UPLOADS,
  {
    id: 'today-upload-minji',
    ...{ photoDate: '2026-11-26', photoId: 'daeun' },
    kind: 'upload',
    actorName: '민지',
    actorAvatarUrl: avatar2,
    groupName: GROUP_NAME,
    groupId: GROUP_ID,
    word: '하늘',
    photoUrl: skyWindow,
    createdAt: minutesAgo(60),
    isRead: false,
  },
  ...PAST,
];

/** 오늘 찍은 후 알림. 내 사진 반응과 댓글이 더해집니다(NOT-01b). */
const AFTER_SHOOT: AppNotification[] = [
  ...TODAY_UPLOADS,
  {
    id: 'today-reaction',
    ...MY_PHOTO,
    kind: 'reaction',
    actorName: '민지',
    actorAvatarUrl: avatar2,
    groupName: GROUP_NAME,
    groupId: GROUP_ID,
    othersCount: 3,
    photoUrl: skyWindow,
    createdAt: minutesAgo(3),
    isRead: false,
  },
  {
    id: 'today-comment',
    ...MY_PHOTO,
    kind: 'comment',
    actorName: '지수',
    actorAvatarUrl: avatar3,
    groupName: GROUP_NAME,
    groupId: GROUP_ID,
    comment: '같은 하늘인데 완전 달라',
    photoUrl: skyBubble,
    createdAt: minutesAgo(12),
    isRead: false,
  },
  ...PAST,
];

/** 내가 사진을 올린 지난날. 오늘은 촬영 여부로 따로 정합니다. 3일 전은 올려서 '바람'이 보이고, 어제는 안 올려서 '구름'이 가려집니다. */
export const MOCK_MY_PAST_UPLOAD_DATES = [daysAgoAt(3, 8)];

/**
 * 서버가 붙기 전에 쓰는 알림 목록을 고릅니다.
 *
 * @remarks
 * 오늘 찍었는지에 따라 찍기 전(NOT-01)과 찍은 후(NOT-01b) 목록이 다릅니다. 주소의 `?mock=empty`는 알림 없음(NOT-01d)입니다.
 */
export function pickMockNotifications(search: string, hasShotToday: boolean) {
  if (new URLSearchParams(search).get('mock') === 'empty') return [];
  return hasShotToday ? AFTER_SHOOT : BEFORE_SHOOT;
}
