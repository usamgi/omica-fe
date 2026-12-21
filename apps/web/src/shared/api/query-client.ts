import { QueryClient } from '@tanstack/react-query';

import { isRetryableError } from './error-message';
import { createMutationCache } from './mutation-cache';

/** 실패한 조회를 다시 해 볼 횟수. 네트워크가 잠깐 끊긴 것만 한 번 더 해 봅니다. */
const MAX_QUERY_RETRIES = 1;

/** 기본 신선 시간. 도메인마다 `queries.ts`가 다시 정합니다. */
const DEFAULT_STALE_TIME_MS = 30_000;

/** 기본 보관 시간. 화면을 떠난 뒤부터 세므로 데이터 나이의 상한은 아닙니다. 사진 서명 URL이 담긴 쿼리는 도메인 `queries.ts`가 `refetchInterval`로 따로 막습니다. */
const DEFAULT_GC_TIME_MS = 30 * 60_000;

/**
 * @description 실패한 조회를 다시 할지 정합니다. 다시 해도 같은 실패(4xx)는 다시 하지 않습니다.
 * @internal
 */
export function shouldRetryQuery(failureCount: number, error: unknown) {
  return failureCount < MAX_QUERY_RETRIES && isRetryableError(error);
}

/**
 * @description 앱 전체가 쓰는 `QueryClient`를 만듭니다.
 *
 * @remarks
 * 뮤테이션은 다시 하지 않습니다. 사진 등록을 두 번 보내면 안 됩니다. 테스트는 이 함수로 따로 만들어 캐시를 나눕니다.
 * @public
 */
export function createQueryClient() {
  return new QueryClient({
    mutationCache: createMutationCache(),
    defaultOptions: {
      queries: {
        retry: shouldRetryQuery,
        staleTime: DEFAULT_STALE_TIME_MS,
        gcTime: DEFAULT_GC_TIME_MS,
      },
      mutations: { retry: 0 },
    },
  });
}

/**
 * @description 앱 전체가 함께 쓰는 `QueryClient`. `App`의 `QueryClientProvider`에 넘깁니다.
 * @public
 */
export const queryClient = createQueryClient();
