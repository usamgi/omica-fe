import type { NotificationResponse } from '@/services/notifications/notification-types';

import { formatNotificationTime } from './notification-date';

interface NotificationCardProps {
  notification: NotificationResponse;
  /** 카드의 굵은 첫 줄 문구 */
  message: string;
  now: Date;
  /** 이 화면에 들어오기 전까지 안 읽은 알림이면 `true`. 아바타 왼쪽 위에 코랄 점이 붙습니다. */
  isUnread: boolean;
  /** 알림을 누르면 불립니다. */
  onOpen: () => void;
}

/**
 * 알림 목록의 한 줄. 아바타, 문구, 사진 썸네일이 있고, 줄 전체가 누르는 버튼입니다.
 * 썸네일은 그날 내가 그 그룹에 사진을 안 올렸으면(`isPhotoOpen: false`) 흐리게 가립니다.
 */
export function NotificationCard({
  notification,
  message,
  now,
  isUnread,
  onOpen,
}: NotificationCardProps) {
  const { actor, room, thumbnailUrl, isPhotoOpen } = notification;
  const time = formatNotificationTime(new Date(notification.createdAt), now);

  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="relative flex w-full items-center gap-3 p-4 text-left"
      >
        {actor?.profileImageUrl ? (
          <img
            src={actor.profileImageUrl}
            alt=""
            className="size-10 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-salmon-200 text-body-s-semibold text-salmon-600"
          >
            {Array.from(actor?.nickname ?? '친구')[0]}
          </span>
        )}
        {isUnread ? (
          <span className="absolute top-4.25 left-4.25 size-2.5 rounded-full border-2 border-white bg-salmon-600">
            <span className="sr-only">새 알림</span>
          </span>
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-body-s-semibold text-grey-900">{message}</p>
          <p className="text-caption-m-medium text-grey-500">
            {room?.name ?? '없어진 방'} · {time}
          </p>
        </div>
        {thumbnailUrl ? <Thumbnail url={thumbnailUrl} isHidden={!isPhotoOpen} /> : null}
      </button>
    </li>
  );
}

interface ThumbnailProps {
  url: string;
  isHidden: boolean;
}

function Thumbnail({ url, isHidden }: ThumbnailProps) {
  if (!isHidden) {
    return <img src={url} alt="사진" className="size-10 shrink-0 rounded-lg object-cover" />;
  }

  // 흐린 가장자리가 비치지 않게 칸보다 크게 그려 잘라 낸다
  return (
    <div
      role="img"
      aria-label="가려진 사진"
      className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-grey-100"
    >
      <img
        src={url}
        alt=""
        className="absolute -inset-1.25 size-[calc(100%+0.625rem)] max-w-none object-cover blur-[2.5px]"
      />
      <div className="absolute inset-0 bg-white/12" />
    </div>
  );
}
