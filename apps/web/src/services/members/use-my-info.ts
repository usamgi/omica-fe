import { useQuery } from '@tanstack/react-query';

import type { MyInfo } from './member-types';
import { membersQueries } from './queries';

/** 내 정보를 읽어 `select`로 화면 모양으로 바꿉니다. `select`는 렌더마다 새로 만들지 않도록 모듈 위에 둔 함수를 넘깁니다. */
export function useMyInfo<Data>(select: (response: MyInfo) => Data) {
  return useQuery({ ...membersQueries.me(), select });
}
