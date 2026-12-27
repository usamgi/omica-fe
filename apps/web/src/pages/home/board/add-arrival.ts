import type { BoardPhoto, HomeBoard } from '@/pages/home/home-types';

import { MAX_FRIEND_PHOTOS } from './board-layout';

/**
 * @description 새로 올라온 친구 사진을 맨 앞에 넣은 프레임 보드를 돌려줍니다.
 *
 * @remarks
 * `friendPhotos`가 최근 순이라 맨 앞에 넣습니다. 화면에서는 다음 빈 칸에 놓입니다. 칸이 모자라면 가장 오래된 사진이 빠집니다.
 * @internal
 */
export function addArrival(board: HomeBoard, photo: BoardPhoto): HomeBoard {
  return {
    ...board,
    friendPhotos: [photo, ...board.friendPhotos].slice(0, MAX_FRIEND_PHOTOS),
  };
}
