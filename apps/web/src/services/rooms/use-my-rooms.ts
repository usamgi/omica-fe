import { useQuery } from '@tanstack/react-query';

import { roomsQueries } from './queries';
import type { RoomSummaryResponse } from './rooms-types';

/** 내 그룹 목록을 읽어 `select`로 화면 모양으로 바꿉니다. `select`는 렌더마다 새로 만들지 않도록 모듈 위에 둔 함수를 넘깁니다. */
export function useMyRooms<Data>(select: (response: RoomSummaryResponse[]) => Data) {
  return useQuery({ ...roomsQueries.list(), select });
}
