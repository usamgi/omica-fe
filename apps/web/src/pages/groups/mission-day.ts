import type { RoomPhotoResponse } from '@/services/photos/photo-types';
import type { RoomMemberResponse, RoomMissionResponse } from '@/services/rooms/rooms-types';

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

/** `2026-11-25`를 키워드 아래의 `11.25`로 바꿉니다. */
export function formatMissionDate(date: string) {
  const [, month, day] = date.split('-');
  return `${month}.${day}`;
}

/** 날짜 탭 아래 줄. 오늘이면 날짜 대신 `오늘`이라고 씁니다. */
export function describeTab(mission: RoomMissionResponse) {
  return `${mission.isToday ? '오늘' : toTabDate(mission.missionDate)} · ${mission.participantCount}명`;
}

/** 단어 아래 줄. `11. 25 미션 · 2명 참여` */
export function describeWord(mission: RoomMissionResponse) {
  const [, month, day] = mission.missionDate.split('-');
  return `${month}. ${day} 미션 · ${mission.participantCount}명 참여`;
}

interface DaySlotsInput {
  /** 그날 올라온 사진. 올린 시각 최신순 */
  photos: readonly RoomPhotoResponse[];
  members: readonly RoomMemberResponse[];
  isToday: boolean;
}

/**
 * @description 서버가 준 그날 사진과 멤버로 그룹 상세의 사진 칸을 고릅니다.
 *
 * @remarks
 * 명세 N대로 오늘은 내 칸이 맨 앞이고, 안 찍었으면 촬영하기 칸, 아직 안 올린 친구는 이니셜 칸으로 둡니다.
 * 지난 날은 올린 사람의 사진만 둡니다. 친구 사진을 가릴지는 서버가 사진마다 준 `isOpen`을 따릅니다.
 * 사진 칸의 `id`는 사진 id라 사진 상세 주소에 그대로 씁니다.
 */
export function buildDaySlots({ photos, members, isToday }: DaySlotsInput): PhotoSlot[] {
  const toSlot = (photo: RoomPhotoResponse, name: string): PhotoSlot => ({
    kind: 'photo',
    id: photo.photoId,
    name,
    photo: photo.thumbnailUrl,
    isLocked: !photo.isOpen,
  });
  const mine = photos.filter((photo) => photo.isMine).map((photo) => toSlot(photo, '나'));
  const friends = photos
    .filter((photo) => !photo.isMine)
    .map((photo) => toSlot(photo, photo.author.nickname));

  if (!isToday) return [...mine, ...friends];

  const waiting: PhotoSlot[] = members
    .filter(
      (member) =>
        !member.isMe && !photos.some((photo) => photo.author.memberId === member.memberId),
    )
    .map((member) => ({ kind: 'waiting', id: member.memberId, name: member.nickname }));
  return [...(mine.length > 0 ? mine : [{ kind: 'shoot' as const }]), ...friends, ...waiting];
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
