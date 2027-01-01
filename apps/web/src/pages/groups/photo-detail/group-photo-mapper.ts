import type {
  MemberSummaryResponse,
  ReactionResponse,
  RoomPhotoResponse,
} from '@/services/photos/photo-types';
import type { RoomDayPhotos } from '@/services/photos/use-room-day-photos';
import { DAY_MS, HOUR_MS, MINUTE_MS } from '@/shared/lib/date';

import type { GroupPhoto, PhotoSticker, StickerAuthor } from './group-photo';

/**
 * @description 서버 시각을 "방금", "N분 전", "N시간 전", "N일 전"으로 바꿉니다.
 * @param now 지금 시각(ms). 테스트에서 고정하려고 받습니다.
 */
export function timeAgo(iso: string, now: number) {
  const elapsed = Math.max(0, now - Date.parse(iso));
  if (elapsed < MINUTE_MS) return '방금';
  if (elapsed < HOUR_MS) return `${Math.floor(elapsed / MINUTE_MS)}분 전`;
  if (elapsed < DAY_MS) return `${Math.floor(elapsed / HOUR_MS)}시간 전`;

  return `${Math.floor(elapsed / DAY_MS)}일 전`;
}

/** 프로필 사진이 없으면 빈 주소를 넘겨, 대체 이미지 없이 비워 둡니다. */
function toAuthor(member: MemberSummaryResponse): StickerAuthor {
  return {
    memberId: member.memberId,
    name: member.nickname,
    avatarUrl: member.profileImageUrl ?? '',
  };
}

function toSticker(reaction: ReactionResponse, now: number): PhotoSticker {
  return {
    id: String(reaction.reactionId),
    emoji: reaction.emoji,
    author: toAuthor(reaction.member),
    timeText: timeAgo(reaction.createdAt, now),
    x: reaction.posX,
    y: reaction.posY,
    isMine: reaction.isMine,
    rotation: reaction.rotation,
  };
}

/** 잠긴 사진은 원본이 없어 흐리게 그릴 썸네일을 씁니다. */
function toGroupPhoto(
  photo: RoomPhotoResponse,
  reactions: ReactionResponse[],
  now: number,
): GroupPhoto {
  return {
    id: photo.photoId,
    roomPhotoId: photo.roomPhotoId,
    authorId: photo.author.memberId,
    authorName: photo.author.nickname,
    authorAvatarUrl: photo.author.profileImageUrl ?? '',
    timeText: timeAgo(photo.uploadedAt, now),
    url: photo.originalUrl ?? photo.thumbnailUrl,
    caption: photo.caption ?? undefined,
    stickers: reactions.map((reaction) => toSticker(reaction, now)),
    hiddenStickerCount: photo.isOpen ? 0 : photo.reactionCount,
    commentCount: photo.commentCount,
    isMine: photo.isMine,
    isLocked: !photo.isOpen,
  };
}

/** 사진 상세 화면이 받는 모양 */
export interface GroupPhotoData {
  groupName: string;
  photos: GroupPhoto[];
  /** 새로 붙이는 이모티콘의 주인 */
  me: StickerAuthor;
}

/**
 * @description 그룹의 그날 사진 응답을 사진 상세 화면의 모양으로 바꿉니다.
 *
 * @remarks
 * 내 이름은 이 그룹에서 쓰는 닉네임이고, 내 프로필 사진은 내 정보(`GET /api/v1/members/me`)에서 받습니다.
 * @param now 지금 시각(ms). "N분 전"을 만듭니다.
 * @param my 내 회원 id와 프로필 사진. 아직 읽지 못했으면 빈 값입니다.
 */
export function toGroupPhotoData(
  day: RoomDayPhotos,
  now: number,
  my: { memberId: string; avatarUrl: string },
): GroupPhotoData {
  return {
    groupName: day.room.name,
    photos: day.photos.map((photo) => toGroupPhoto(photo, day.reactions[photo.photoId] ?? [], now)),
    me: { memberId: my.memberId, name: day.room.myNickname, avatarUrl: my.avatarUrl },
  };
}
