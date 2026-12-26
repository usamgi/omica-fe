import { useEffect } from 'react';

import { listenAppPushToken } from '@/shared/push/app-push';

import { servRegisterPushDevice } from './notification-services';

/**
 * @description 앱이 보낸 푸시 토큰을 서버에 등록합니다. 앱 전체에서 한 번만 씁니다.
 *
 * @remarks 등록에 실패해도 알리지 않습니다. 다음에 앱을 열어 홈에 오면 다시 등록합니다.
 * @internal
 */
export function useAppPushRegistration() {
  useEffect(
    () =>
      listenAppPushToken(({ fcmToken, deviceType }) => {
        servRegisterPushDevice(fcmToken, deviceType).catch(() => undefined);
      }),
    [],
  );
}
