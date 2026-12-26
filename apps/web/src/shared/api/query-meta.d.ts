import '@tanstack/react-query';

import type { ApiErrorCode } from './api-error-code';

declare module '@tanstack/react-query' {
  interface Register {
    /**
     * @description `useMutation`의 `meta`. 실패 토스트를 어떻게 띄울지 정합니다.
     *
     * @remarks
     * TanStack Query는 `Record<string, unknown>`을 만족해야 등록을 받습니다. 이름 붙인 `interface`는 그 조건을 채우지 못하고, `Record`를 상속하면 키 오타(`isSilnt`)가 통과해서 타입 리터럴로 적습니다.
     */
    mutationMeta: {
      /** 실패 문구가 기본 문구로 떨어질 때 대신 쓸 문구. 예: '보내지 못했어요. 다시 시도해 주세요' */
      fallbackMessage?: string;
      /** 공통 문구가 이 동작에 맞지 않는 코드만 다르게 말합니다. */
      messages?: Partial<Record<ApiErrorCode, string>>;
      /** 실패를 토스트로 알리지 않습니다. `isError`와 `error`는 그대로 남습니다. */
      isSilent?: boolean;
    };
  }
}
