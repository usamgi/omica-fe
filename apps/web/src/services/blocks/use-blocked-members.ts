import { useQuery } from '@tanstack/react-query';

import type { BlockedMemberResponse } from './block-types';
import { blocksQueries } from './queries';

/**
 * @description 내가 차단한 사람을 읽습니다.
 * @param select 서버 목록을 화면 모양으로 바꿉니다.
 * @public
 */
export function useBlockedMembers<T>(select: (members: BlockedMemberResponse[]) => T) {
  return useQuery({ ...blocksQueries.list(), select });
}
