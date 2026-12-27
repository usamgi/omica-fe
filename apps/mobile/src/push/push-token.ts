import type { PushDeviceType } from '@mission/shared';
import { getApps } from '@react-native-firebase/app';
import {
  AuthorizationStatus,
  getMessaging,
  getToken,
  hasPermission,
  onTokenRefresh,
  requestPermission,
} from '@react-native-firebase/messaging';
import { PermissionsAndroid, Platform } from 'react-native';

/** Android 13(API 33)부터 알림을 띄우려면 사용자에게 권한을 받아야 합니다. */
const ANDROID_NOTIFICATION_PERMISSION_API = 33;

export const PUSH_DEVICE_TYPE: PushDeviceType = Platform.OS === 'ios' ? 'IOS' : 'ANDROID';

/**
 * Firebase 설정 파일을 넣고 빌드한 앱인지. 파일 없이 빌드하면 `app.config.ts`가 Firebase 플러그인을 넣지 않아 기본 앱이 없습니다.
 */
export const hasPush = getApps().length > 0;

function isIosStatusAllowed(status: number) {
  return status === AuthorizationStatus.AUTHORIZED || status === AuthorizationStatus.PROVISIONAL;
}

async function isAndroidAllowed(canAsk: boolean) {
  if (Number(Platform.Version) < ANDROID_NOTIFICATION_PERMISSION_API) return true;
  const permission = PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS;
  if (await PermissionsAndroid.check(permission)) return true;
  if (!canAsk) return false;
  return (await PermissionsAndroid.request(permission)) === PermissionsAndroid.RESULTS.GRANTED;
}

async function isIosAllowed(canAsk: boolean) {
  const messaging = getMessaging();
  const status = await hasPermission(messaging);
  if (isIosStatusAllowed(status)) return true;
  // 한 번 거절하면 iOS는 다시 묻지 않으므로, 묻지 않은 기기에서만 묻는다
  if (!canAsk || status !== AuthorizationStatus.NOT_DETERMINED) return false;
  return isIosStatusAllowed(await requestPermission(messaging));
}

/**
 * @description 알림이 허용된 기기의 FCM 토큰을 읽습니다.
 *
 * @param canAsk `true`면 아직 권한을 묻지 않은 기기에서 권한을 묻습니다.
 * @returns 권한이 없거나 Firebase 없이 빌드한 앱이면 `null`
 * @throws 토큰을 받지 못하면(네트워크 오류 등) 던집니다.
 * @internal
 */
export async function readPushToken(canAsk: boolean) {
  if (!hasPush) return null;
  const isAllowed =
    Platform.OS === 'android' ? await isAndroidAllowed(canAsk) : await isIosAllowed(canAsk);
  return isAllowed ? getToken(getMessaging()) : null;
}

/**
 * @description 앱이 켜져 있는 동안 FCM이 토큰을 바꾸면 새 토큰으로 부릅니다.
 * @returns 그만 듣는 함수
 * @internal
 */
export function watchPushToken(listener: (fcmToken: string) => void) {
  if (!hasPush) return () => {};
  return onTokenRefresh(getMessaging(), listener);
}
