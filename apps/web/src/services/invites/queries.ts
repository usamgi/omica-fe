import { queryOptions } from '@tanstack/react-query';

import { servFetchInvite } from './invite-services';

/** 초대 도메인의 쿼리 */
export const inviteQueries = {
  all: () => ['invites'] as const,
  detail: (code: string) =>
    queryOptions({
      queryKey: [...inviteQueries.all(), code] as const,
      queryFn: ({ signal }) => servFetchInvite(code, signal),
    }),
};
