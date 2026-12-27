import { useQuery } from '@tanstack/react-query';

import type { PhotoRoomResponse } from './photo-types';
import { photoQueries } from './queries';

/**
 * @description 사진이 올라간 내 그룹을 읽어 `select`로 화면 모양으로 바꿉니다. 내가 공유한 그룹이 먼저입니다.
 *
 * @param enabled 서버에 묻지 않을 사진(가짜 데이터)이면 `false`를 넘깁니다.
 * @remarks `select`는 렌더마다 새로 만들지 않도록 모듈 위에 둔 함수를 넘깁니다.
 * @public
 */
export function usePhotoRooms<Data>(
  photoId: string,
  select: (rooms: PhotoRoomResponse[]) => Data,
  enabled: boolean,
) {
  return useQuery({ ...photoQueries.rooms(photoId), select, enabled });
}
