import type { AppShareEvent } from '@mission/shared';
import { File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

import { isShareFileName, shareFileName } from '@/lib/share-file-name';

/** 지우지 못해도 던지지 않습니다. 캐시는 OS도 비우므로, 정리에 실패했다고 공유를 막지 않습니다. */
function deletePreviousShareFiles() {
  try {
    for (const entry of Paths.cache.list()) {
      if (entry instanceof File && isShareFileName(entry.name)) entry.delete();
    }
  } catch (error) {
    console.warn('이전 공유 파일을 지우지 못함', error);
  }
}

/**
 * @description PNG를 앱 캐시에 저장해 기기 공유창을 열고, 창이 닫히면 결과를 돌려줍니다.
 *
 * @remarks
 * 공유받은 앱이 창이 닫힌 뒤에 파일을 읽을 수 있어 바로 지우지 않고, 다음에 공유할 때 지웁니다.
 * @internal
 */
export async function shareImage(base64: string): Promise<AppShareEvent> {
  try {
    deletePreviousShareFiles();
    const file = new File(Paths.cache, shareFileName(new Date()));
    await file.write(base64, { encoding: 'base64' });
    await shareAsync(file.uri, { mimeType: 'image/png' });
    return { type: 'closed' };
  } catch (error) {
    console.warn('이미지를 공유하지 못함', error);
    return { type: 'failed' };
  }
}
