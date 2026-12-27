import { MutationCache } from '@tanstack/react-query';

import { useToastStore } from '@/shared/ui/toast/toast-store';

import { ApiError } from './api-fetch';
import { DEFAULT_ERROR_MESSAGE, getErrorMessage } from './error-message';

/**
 * @description 모든 뮤테이션의 실패를 한 곳에서 토스트로 알리는 `MutationCache`를 만듭니다.
 *
 * @remarks
 * 훅이나 화면의 `onError`에서도 토스트를 띄우면 한 번 실패에 두 번 뜨므로, 토스트는 여기서만 띄웁니다. 재발급까지 거절된 401(`isSessionExpired`)은 `SessionExpiredRedirect`가 안내하고 로그인으로 보내므로 알리지 않습니다. 문구는 `getErrorMessage`가 정하고, 기본 문구로 떨어지면 `meta.fallbackMessage`를 씁니다. `meta.messages`에 그 코드가 있으면 그 문구가 먼저입니다.
 * @public
 */
export function createMutationCache() {
  return new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      const isSessionExpired = error instanceof ApiError && error.isSessionExpired;
      if (mutation.meta?.isSilent || isSessionExpired) return;

      const ownMessage = error instanceof ApiError && mutation.meta?.messages?.[error.code];
      const message = ownMessage || getErrorMessage(error);
      const shownMessage =
        message === DEFAULT_ERROR_MESSAGE ? (mutation.meta?.fallbackMessage ?? message) : message;

      useToastStore.getState().show(shownMessage, { hasCheck: false });
    },
  });
}
