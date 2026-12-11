import type { HomeBoardResponse } from './home-types';

/** 서버가 홈 보드에 주는 친구 사진 상한 */
const MAX_FRIEND_PHOTOS = 60;

/**
 * @description `since`로 받은 새 친구 사진을 지금 보드에 합칩니다.
 *
 * @remarks
 * 새 사진이 앞에 오고, 같은 친구의 옛 칸은 뺍니다. 60장을 넘으면 가장 오래된 사진이 빠집니다. 단어, 내 사진, 친구 수는 새 응답 것을 씁니다.
 * @internal
 */
export function mergeNewFriendPhotos(
  current: HomeBoardResponse,
  newer: HomeBoardResponse,
): HomeBoardResponse {
  const newMemberIds = new Set(newer.friendPhotos.map((photo) => photo.memberId));
  const kept = current.friendPhotos.filter((photo) => !newMemberIds.has(photo.memberId));

  return { ...newer, friendPhotos: [...newer.friendPhotos, ...kept].slice(0, MAX_FRIEND_PHOTOS) };
}

/**
 * @description 보드의 친구 사진 중 가장 늦게 올라온 시각. 다음 `since`로 씁니다.
 *
 * @remarks
 * 기기 시계가 아니라 서버가 준 시각이라 기기 시계가 틀려도 빠뜨리지 않습니다. 친구 사진이 없으면 `null`입니다.
 * @internal
 */
export function latestUploadedAt(board: HomeBoardResponse) {
  return board.friendPhotos.reduce<string | null>(
    (latest, photo) =>
      latest === null || Date.parse(photo.uploadedAt) > Date.parse(latest)
        ? photo.uploadedAt
        : latest,
    null,
  );
}
