import { ApiError } from '@/shared/api/api-fetch';

const NOT_FOUND_STATUS = 404;

/** 그룹이 없거나 내가 멤버가 아니라 다시 해 봐도 소용없는 실패인지 봅니다. */
export function isMissingRoom(error: unknown) {
  return (
    error instanceof ApiError &&
    (error.code === 'NOT_ROOM_MEMBER' || error.status === NOT_FOUND_STATUS)
  );
}
