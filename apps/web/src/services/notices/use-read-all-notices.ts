import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { servReadAllNotices } from './notice-services';
import type { NoticeUnreadResponse } from './notice-types';
import { noticesQueries } from './queries';

/**
 * @description 공지 목록에 들어오면 공지를 모두 본 것으로 서버에 알립니다.
 *
 * @remarks
 * 알리고 나면 빨간 점 캐시를 바로 끄므로 프로필로 돌아갔을 때 다시 읽지 않아도 점이 없습니다.
 * 실패해도 공지를 보는 데는 문제가 없어 토스트를 띄우지 않습니다. 다음에 목록에 들어오면 다시 알립니다.
 * @public
 */
export function useReadAllNotices() {
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: servReadAllNotices,
    onSuccess: () => {
      queryClient.setQueryData<NoticeUnreadResponse>(noticesQueries.unread().queryKey, {
        hasUnread: false,
      });
    },
    meta: { isSilent: true },
  });

  useEffect(() => {
    mutate();
  }, [mutate]);
}
