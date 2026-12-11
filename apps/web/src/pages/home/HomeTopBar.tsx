import { Link } from 'react-router';

import { BellBadgeIcon, BellIcon, OmicaLogoIcon } from '@/shared/icons';

import { UserIcon } from './icons/UserIcon';

interface HomeTopBarProps {
  /** 읽지 않은 알림이 있으면 종에 빨간 점을 붙입니다. */
  hasNewNotification: boolean;
}

/**
 * @description 홈 화면 전용 상단 바. 알림과 프로필 화면으로 가는 링크가 있습니다.
 *
 * @remarks
 * 두 칩에 붙인 `data-board-cover`는 반응 뿅이 칩에 통째로 가려지는 자리를 피하는 표시입니다.
 * @internal
 * @name HomeTopBar
 */
export function HomeTopBar({ hasNewNotification }: HomeTopBarProps) {
  const NotificationIcon = hasNewNotification ? BellBadgeIcon : BellIcon;

  return (
    <header className="flex h-14 items-center justify-between px-4 py-2">
      <h1
        data-board-cover
        className="flex h-10 items-center rounded-full bg-white px-4 backdrop-blur-400"
      >
        <OmicaLogoIcon className="h-6 w-auto" title="Omica" />
      </h1>
      <nav
        data-board-cover
        className="flex h-10 items-center rounded-full bg-white px-2 text-grey-1000 backdrop-blur-400"
      >
        <Link
          to="/notifications"
          aria-label={hasNewNotification ? '알림, 새 알림 있음' : '알림'}
          className="flex size-10 items-center justify-center"
        >
          <NotificationIcon className="size-6" />
        </Link>
        <Link
          to="/profile"
          aria-label="프로필"
          className="flex size-10 items-center justify-center"
        >
          <UserIcon className="size-6" />
        </Link>
      </nav>
    </header>
  );
}
