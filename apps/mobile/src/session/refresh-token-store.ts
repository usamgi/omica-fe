import { File, Paths } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';

import type { RefreshTokenStore } from '@/lib/session-keeper';

const REFRESH_TOKEN_KEY = 'omica.refreshToken';

/** 백업으로 다른 기기에 옮겨지지 않게 합니다. */
const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

/** iOS 키체인은 앱을 지워도 남을 수 있습니다. 앱과 함께 지워지는 파일이 없으면 새로 설치한 것으로 보고 남은 토큰을 지웁니다. */
async function removeLeftover() {
  const marker = new File(Paths.document, 'secure-session');
  if (marker.exists) return;
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY, OPTIONS);
  marker.create();
}

export const refreshTokenStore: RefreshTokenStore = {
  async read() {
    await removeLeftover();
    return SecureStore.getItemAsync(REFRESH_TOKEN_KEY, OPTIONS);
  },
  async write(refreshToken) {
    await removeLeftover();
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken, OPTIONS);
  },
  remove: () => SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY, OPTIONS),
};
