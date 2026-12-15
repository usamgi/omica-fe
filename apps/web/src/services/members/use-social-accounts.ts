import { useQuery } from '@tanstack/react-query';

import { membersQueries } from './queries';

/** 내 계정에 연결된 소셜 계정을 읽습니다. */
export function useSocialAccounts() {
  return useQuery(membersQueries.socialAccounts());
}
