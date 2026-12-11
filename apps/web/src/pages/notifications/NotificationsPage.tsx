import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

import {
  startScreenTransition,
  useTransitionNavigate,
} from '@/shared/hooks/use-transition-navigate';
import { BellIcon } from '@/shared/icons';
import { useTodayShotStore } from '@/shared/stores/today-shot';
import { TopBar } from '@/shared/ui/top-bar';

import { MOCK_MY_PAST_UPLOAD_DATES, pickMockNotifications } from './mock/notifications';
import { NotificationCard } from './NotificationCard';
import { toDayKey } from './notification-date';
import { notificationPath } from './notification-path';
import { useNotificationReadStore } from './notification-read-store';
import { groupNotifications } from './notification-sections';
import type { AppNotification } from './notification-types';

/**
 * @description 알림 화면
 *
 * @remarks
 * 홈 상단의 종으로 들어옵니다. 알림을 오늘, 어제, 이전으로 묶어 최근 것부터 보여 줍니다. 그날 내가 사진을 안 올렸으면 그날 친구 사진은 날이 지나도 흐리게 가립니다.
 * 들어오면 모두 읽음이 되어 다음에 들어올 때는 안 읽음 점이 없습니다. 알림을 누르면 사진 알림은 그룹 사진 상세로, 새 멤버 알림은 그룹 상세로 갑니다.
 * 서버가 붙기 전에는 `mock/`의 알림을 씁니다. 오늘 찍었는지는 촬영 화면이 남긴 `today-shot` 스토어와 주소의 `?mock=after`로 정합니다.
 * @internal
 * @name NotificationsPage
 */
export function NotificationsPage() {
  const navigate = useNavigate();
  const transitionNavigate = useTransitionNavigate();
  const { search } = useLocation();
  const hasSentShot = useTodayShotStore((state) => state.sent !== null);
  const markRead = useNotificationReadStore((state) => state.markRead);
  const [now] = useState(() => new Date());
  // 들어온 순간까지 읽은 알림을 붙잡아 둔다. 읽음 처리 뒤에도 이번에는 점이 보인다.
  const [readIdsAtEntry] = useState(() => useNotificationReadStore.getState().readIds);

  const hasShotToday = hasSentShot || new URLSearchParams(search).get('mock') === 'after';
  const notifications = pickMockNotifications(search, hasShotToday);
  const sections = groupNotifications(notifications, now);
  const myUploadDays = new Set(MOCK_MY_PAST_UPLOAD_DATES.map((date) => toDayKey(new Date(date))));
  if (hasShotToday) myUploadDays.add(toDayKey(now));

  const goBack = () => startScreenTransition('back', () => void navigate(-1));
  const isUnread = (notification: AppNotification) =>
    !notification.isRead && !readIdsAtEntry.has(notification.id);
  const isPhotoHidden = (notification: AppNotification) =>
    !myUploadDays.has(toDayKey(new Date(notification.createdAt)));

  useEffect(() => {
    markRead(notifications.map((notification) => notification.id));
  }, [markRead, notifications]);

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
            <section
              key={section.label}
              aria-label={section.label}
              className="overflow-hidden rounded-3xl border border-grey-100 bg-white"
            >
              <h2 className="px-4 pt-4 text-body-l-semibold text-grey-500">{section.label}</h2>
              <ul>
                {section.notifications.map((notification) => (
                  <NotificationCard
                    key={notification.id}
                    notification={notification}
                    now={now}
                    isUnread={isUnread(notification)}
                    isPhotoHidden={isPhotoHidden(notification)}
                    onOpen={() => transitionNavigate(notificationPath(notification))}
                  />
                ))}
              </ul>
            </section>
          ))}
          <p className="text-center text-caption-m-medium text-grey-500">최근 30일 알림만 보여요</p>
        </div>
      )}
    </main>
  );
}
