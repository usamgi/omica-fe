import type { PushData } from '@mission/shared';
import { useEffect, useEffectEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { listenAppPushOpen } from '@/shared/push/app-push';

import { pushTarget } from './push-target';
import { useOpenGroupPhoto } from './use-open-group-photo';

/**
 * @description 앱에서 알림을 누르면 그 알림의 화면으로 보냅니다. 그리는 것은 없습니다.
 *
 * @remarks 라우터 안에 하나만 둡니다. 지금 화면 위에 쌓으므로 뒤로 가면 보던 화면으로 돌아옵니다. 이미 그 화면이면 쌓지 않습니다.
 * @name PushOpenRedirect
 */
export function PushOpenRedirect() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const openPhoto = useOpenGroupPhoto((path) => void navigate(path));

  const openPush = useEffectEvent((data: PushData) => {
    const target = pushTarget(data);
    if (target.kind === 'photo') openPhoto(target.roomId, target.photoId);
    else if (target.path !== pathname) void navigate(target.path);
  });

  useEffect(() => listenAppPushOpen(openPush), []);

  return null;
}
