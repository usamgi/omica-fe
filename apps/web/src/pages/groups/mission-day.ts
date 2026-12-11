import type { GroupMember } from './group-list';

/** 그날 사진을 올린 기록 한 개 */
export interface MissionPost {
  memberId: string;
  photo: string;
}

/** 그룹의 미션 하루. 단어와 그날 올린 사진들입니다. */
export interface MissionDay {
  /** `YYYY-MM-DD` */
  date: string;
  word: string;
  /** 최근에 올린 순 */
  posts: MissionPost[];
}

/** 사진 칸 한 개. 내 칸, 올린 사진, 아직 안 올린 친구 중 하나입니다. */
export type PhotoSlot =
  | { kind: 'shoot' }
  | { kind: 'photo'; id: string; name: string; photo: string; isLocked: boolean }
  | { kind: 'waiting'; id: string; name: string };

/** `2026-11-25`를 날짜 탭의 `11/25`로 바꿉니다. */
function toTabDate(date: string) {
  const [, month, day] = date.split('-');
  return `${month}/${day}`;
}

/** 날짜 탭 아래 줄. 오늘이면 날짜 대신 `오늘`이라고 씁니다. */
export function describeTab(day: MissionDay, isToday: boolean) {
  return `${isToday ? '오늘' : toTabDate(day.date)} · ${day.posts.length}명`;
}

/** 단어 아래 줄. `11. 25 미션 · 2명 참여` */
export function describeWord(day: MissionDay) {
  const [, month, day_] = day.date.split('-');
  return `${month}. ${day_} 미션 · ${day.posts.length}명 참여`;
}

/**
 * @description 그날 화면에 놓을 사진 칸을 고릅니다.
 *
 * @remarks
 * 명세 N대로 오늘은 내 칸이 맨 앞이고, 안 찍었으면 촬영하기 칸, 아직 안 올린 친구는 이니셜 칸으로 둡니다.
 * 지난 날은 올린 사람의 사진만 둡니다. 그날 내가 안 올렸으면 친구 사진은 가려집니다.
 */
export function buildSlots(
  day: MissionDay,
  members: readonly GroupMember[],
  myId: string,
  isToday: boolean,
): PhotoSlot[] {
  const myPost = day.posts.find((post) => post.memberId === myId);
  const isLocked = !myPost;
  const nameOf = (memberId: string) => members.find((member) => member.id === memberId)?.name ?? '';
  const friendPhotos: PhotoSlot[] = day.posts
    .filter((post) => post.memberId !== myId)
    .map((post) => ({
      kind: 'photo',
      id: post.memberId,
      name: nameOf(post.memberId),
      photo: post.photo,
      isLocked,
    }));
  const mySlot: PhotoSlot[] = myPost
    ? [{ kind: 'photo', id: myId, name: '나', photo: myPost.photo, isLocked: false }]
    : [];

  if (!isToday) return [...mySlot, ...friendPhotos];

  const waiting: PhotoSlot[] = members
    .filter((member) => !day.posts.some((post) => post.memberId === member.id))
    .map((member) => ({ kind: 'waiting', id: member.id, name: member.name }));
  return [...(myPost ? mySlot : [{ kind: 'shoot' as const }]), ...friendPhotos, ...waiting];
}
