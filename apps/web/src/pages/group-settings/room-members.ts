import type { RoomMemberResponse } from '@/services/rooms/rooms-types';

/** 나를 맨 앞에 두고, 나머지는 서버가 준 순서를 지킵니다. */
export function meFirst(members: readonly RoomMemberResponse[]) {
  return [...members].sort((a, b) => Number(b.isMe) - Number(a.isMe));
}
