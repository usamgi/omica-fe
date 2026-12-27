import type { PushData } from '@mission/shared';
import {
  getInitialNotification,
  getMessaging,
  onMessage,
  onNotificationOpenedApp,
  type RemoteMessage,
} from '@react-native-firebase/messaging';
import {
  addNotificationResponseReceivedListener,
  AndroidImportance,
  clearLastNotificationResponse,
  getLastNotificationResponse,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { Platform } from 'react-native';

import { createRepeatFilter, toPushData } from '@/lib/push-message';

import { hasPush } from './push-token';

/** `app.config.ts`의 expo-notifications `defaultChannel`과 같아야 합니다. 앱이 꺼져 있을 때 FCM이 띄우는 알림도 이 채널로 갑니다. */
export const PUSH_CHANNEL_ID = 'default';

/** 알림 하나를 누르면 Firebase와 expo-notifications가 함께 알려 올 수 있어, 그 사이를 넉넉히 잡습니다. */
const REPEAT_OPEN_WINDOW_MS = 2000;

// iOS는 앱을 보고 있을 때 온 푸시를 띄울지 이 함수로 정한다. 알림이 오기 전에 정해 두어야 해서 불러오자마자 정한다.
// Android는 소리를 끄면 위에서 내려오는 배너도 뜨지 않는다.
if (hasPush) {
  setNotificationHandler({
    handleNotification: () =>
      Promise.resolve({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
  });
}

/**
 * @description Android 알림 채널을 만듭니다. 이미 있으면 그대로 둡니다.
 *
 * @remarks 채널이 없으면 FCM이 "기타" 채널을 만들어 알림이 위에서 내려오지 않습니다.
 * @internal
 */
export async function preparePushChannel() {
  if (!hasPush || Platform.OS !== 'android') return;
  await setNotificationChannelAsync(PUSH_CHANNEL_ID, {
    name: '알림',
    importance: AndroidImportance.HIGH,
  });
}

/**
 * @description 앱을 보고 있는 동안 온 푸시를 Android 알림으로 띄웁니다.
 *
 * @remarks Android에서는 앱을 보고 있으면 FCM이 알림을 띄우지 않습니다. iOS는 `setNotificationHandler`가 띄웁니다.
 * @returns 그만 띄우는 함수
 * @internal
 */
export function showForegroundPush() {
  if (!hasPush || Platform.OS !== 'android') return () => {};
  return onMessage(getMessaging(), ({ notification, data }) => {
    if (!notification) return;
    void scheduleNotificationAsync({
      content: { title: notification.title, body: notification.body, data: toPushData(data) ?? {} },
      trigger: { channelId: PUSH_CHANNEL_ID },
    });
  });
}

/**
 * @description 사용자가 알림을 누르면 그 푸시의 `data`로 부릅니다. 앱이 알림을 눌러 켜졌을 때도 부릅니다.
 *
 * @remarks
 * FCM이 띄운 알림은 Firebase가, 앱을 보고 있을 때 `showForegroundPush`가 띄운 Android 알림은 expo-notifications가 알려 줍니다.
 * 하나를 누르면 둘 다 알려 올 수 있어 같은 `data`가 곧바로 다시 오면 거릅니다.
 * @returns 그만 듣는 함수
 * @internal
 */
export function watchPushOpen(listener: (data: PushData) => void) {
  if (!hasPush) return () => {};

  const isFirst = createRepeatFilter(REPEAT_OPEN_WINDOW_MS);
  const open = (rawData: unknown) => {
    const data = toPushData(rawData);
    if (data && isFirst(JSON.stringify(data))) listener(data);
  };
  const openMessage = (message: RemoteMessage | null) => open(message?.data);

  const messaging = getMessaging();
  void getInitialNotification(messaging).then(openMessage);
  const stopFirebase = onNotificationOpenedApp(messaging, openMessage);
  if (Platform.OS !== 'android') return stopFirebase;

  const lastResponse = getLastNotificationResponse();
  if (lastResponse) {
    clearLastNotificationResponse();
    open(lastResponse.notification.request.content.data);
  }
  const responseSubscription = addNotificationResponseReceivedListener((response) =>
    open(response.notification.request.content.data),
  );
  return () => {
    stopFirebase();
    responseSubscription.remove();
  };
}
