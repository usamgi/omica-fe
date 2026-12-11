import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

import { GroupListFallback } from '@/pages/camera/share-step/GroupListFallback';
import type { NotificationResponse } from '@/services/notifications/notification-types';
import { notificationQueries } from '@/services/notifications/queries';
import { useReadAllNotifications } from '@/services/notifications/use-read-all-notifications';
import { photoQueries } from '@/services/photos/queries';
import { ApiError } from '@/shared/api/api-fetch';
import { getErrorMessage } from '@/shared/api/error-message';
import {
  startScreenTransition,
  useTransitionNavigate,
} from '@/shared/hooks/use-transition-navigate';
import { BellIcon } from '@/shared/icons';
import { ListCard } from '@/shared/ui/list-card';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { NotificationCard } from './NotificationCard';
import { toDayKey } from './notification-date';
import { notificationMessage } from './notification-message';
import { groupNotifications } from './notification-sections';
import { DELETED_PHOTO_MESSAGE, groupPhotoPath, notificationTarget } from './notification-target';

const NOT_FOUND_STATUS = 404;

/**
 * @description 알림 화면 (NOT-01)
 *
 * @remarks
 * 홈 상단의 종으로 들어옵니다. 알림(`GET /notifications`)을 오늘, 어제, 이전으로 묶어 최근 것부터 보여 줍니다. 그날 내가 사진을 안 올렸으면 친구 사진 썸네일을 흐리게 가립니다.
 * 알림을 처음 받으면 모두 읽음(`PATCH /notifications/read-all`)으로 바꾸고 홈 종의 점을 다시 읽습니다. 이번에 보는 동안에는 들어올 때 안 읽었던 알림에 점을 남깁니다.
 * 사진 알림을 누르면 사진 상세를 읽어 올린 날짜로 그룹 사진 상세에 가고, 새 멤버와 그룹 이름 변경은 그 그룹으로 갑니다. 볼 수 없는 알림은 이동 없이 토스트로 알립니다(NOT-01e).
 * @internal
 * @name NotificationsPage
 */
export function NotificationsPage() {
  const navigate = useNavigate();
  const transitionNavigate = useTransitionNavigate();
  const queryClient = useQueryClient();
  const showToast = useToast();
  const notifications = useQuery(notificationQueries.list());
  const readAll = useReadAllNotifications();
  const [now] = useState(() => new Date());
  // 처음 받은 목록에서 안 읽은 알림을 붙잡아 둔다. 모두 읽음 뒤에 다시 읽어도 이번에는 점이 보인다.
  const [unreadIdsAtEntry, setUnreadIdsAtEntry] = useState<ReadonlySet<number> | null>(null);
  const goBack = () => startScreenTransition('back', () => void navigate(-1));

  // 처음 받은 목록을 그리는 렌더에서 한 번만 붙잡는다
  if (unreadIdsAtEntry === null && notifications.data) {
    const unread = notifications.data.content.filter((item) => !item.isRead);
    setUnreadIdsAtEntry(new Set(unread.map((item) => item.notificationId)));
  }

  const { mutate: markAllRead } = readAll;
  const hasUnreadAtEntry = (unreadIdsAtEntry?.size ?? 0) > 0;
  useEffect(() => {
    if (hasUnreadAtEntry) markAllRead();
  }, [hasUnreadAtEntry, markAllRead]);

  if (!notifications.data) {
    return (
      <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)]">
        <TopBar onBack={goBack} title="알림" />
        <GroupListFallback
          isPending={notifications.isPending}
          error={notifications.error}
          onRetry={() => void notifications.refetch()}
        />
      </main>
    );
  }

  const shown = notifications.data.content.flatMap((notification) => {
    const message = notificationMessage(notification);
    return message ? [{ notification, message }] : [];
  });
  const messageOf = new Map(shown.map(({ notification, message }) => [notification, message]));
  const sections = groupNotifications(
    shown.map(({ notification }) => notification),
    now,
  );

  const openPhoto = (roomId: string, photoId: string) => {
    queryClient
      .fetchQuery(photoQueries.detail(roomId, photoId))
      .then((photo) =>
        transitionNavigate(groupPhotoPath(roomId, toDayKey(new Date(photo.uploadedAt)), photoId)),
      )
      .catch((error: unknown) =>
        showToast(
          error instanceof ApiError && error.status === NOT_FOUND_STATUS
            ? DELETED_PHOTO_MESSAGE
            : getErrorMessage(error),
          { hasCheck: false },
        ),
      );
  };

  const open = (notification: NotificationResponse) => {
    const target = notificationTarget(notification);
    if (target.kind === 'room') transitionNavigate(target.path);
    else if (target.kind === 'photo') openPhoto(target.roomId, target.photoId);
    else showToast(target.message, { hasCheck: false });
  };

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(2rem+env(safe-area-inset-bottom))]">
      <TopBar onBack={goBack} title="알림" />
      {sections.length === 0 ? (
        <div className="flex h-75 flex-col items-center justify-end gap-3 px-4 text-center">
          <BellIcon className="size-12 text-grey-900" />
          <p className="text-heading-h2 text-grey-900">아직 알림이 없어요</p>
          <p className="text-body-s-medium text-grey-500">친구가 사진을 올리면 여기서 알려줘요</p>
        </div>
      ) : (
        <div className="flex flex-col gap-8 px-4">
          {sections.map((section) => (
            <ListCard key={section.label} title={section.label}>
              {section.notifications.map((notification) => (
                <NotificationCard
                  key={notification.notificationId}
                  notification={notification}
                  message={messageOf.get(notification) ?? ''}
                  now={now}
                  isUnread={unreadIdsAtEntry?.has(notification.notificationId) ?? false}
                  onOpen={() => open(notification)}
                />
              ))}
            </ListCard>
          ))}
          <p className="text-center text-caption-m-medium text-grey-500">최근 30일 알림만 보여요</p>
        </div>
      )}
    </main>
  );
}
