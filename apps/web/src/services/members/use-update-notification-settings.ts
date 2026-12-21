import { useMutation, useQueryClient } from '@tanstack/react-query';

import { servUpdateNotificationSettings } from './member-services';
import { membersQueries } from './queries';

const MUTATION_KEY = ['members', 'update-notification-settings'];

/**
 * @description 알림을 켜거나 끕니다.
 *
 * @remarks
 * 누르자마자 스위치가 바뀌도록 캐시를 먼저 고치고, 실패하면 되돌립니다. 실패 토스트는 `MutationCache`가 띄웁니다.
 * 연달아 누르면 요청을 누른 순서대로 하나씩 보내고, 되돌리기와 다시 읽기는 마지막 요청만 합니다. 먼저 끝난 요청이 나중에 누른 값을 덮지 않게 하려는 것입니다.
 * @public
 */
export function useUpdateNotificationSettings() {
  const queryClient = useQueryClient();
  const { queryKey } = membersQueries.notificationSettings();
  const isLastRequest = () => queryClient.isMutating({ mutationKey: MUTATION_KEY }) === 1;

  return useMutation({
    mutationKey: MUTATION_KEY,
    scope: { id: MUTATION_KEY.join('/') },
    mutationFn: (pushEnabled: boolean) => servUpdateNotificationSettings({ pushEnabled }),
    onMutate: async (pushEnabled) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      queryClient.setQueryData(queryKey, { pushEnabled });
      return { previous };
    },
    onError: (_error, _pushEnabled, context) => {
      if (isLastRequest()) queryClient.setQueryData(queryKey, context?.previous);
    },
    onSettled: () => {
      if (isLastRequest()) void queryClient.invalidateQueries({ queryKey });
    },
    meta: { fallbackMessage: '알림 설정을 바꾸지 못했어요. 다시 시도해 주세요' },
  });
}
