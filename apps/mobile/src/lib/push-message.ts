import type { PushData, PushRequest } from '@mission/shared';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * @description 웹이 보낸 메시지에서 푸시 요청을 꺼냅니다.
 *
 * @remarks
 * WebView에 뜬 어느 페이지든 보낼 수 있어서, 모양이 맞지 않으면 `null`을 돌려 무시하게 합니다.
 * @internal
 */
export function readPushRequest(data: string): PushRequest | null {
  try {
    const message: unknown = JSON.parse(data);
    if (!isRecord(message)) return null;

    const { type, canAsk } = message;
    if (type === 'push-open-ready') return { type };
    if (type !== 'push-token' || typeof canAsk !== 'boolean') return null;
    return { type, canAsk };
  } catch {
    return null;
  }
}

/**
 * @description 알림에 실린 `data`에서 문자열 값만 남깁니다.
 *
 * @remarks 서버는 값을 모두 문자열로 보냅니다. 다른 값이 섞이면 웹이 주소를 만들 때 쓰지 않도록 뺍니다.
 * @returns 남은 값이 없으면 `null`
 * @internal
 */
export function toPushData(data: unknown): PushData | null {
  if (!isRecord(data)) return null;

  const entries = Object.entries(data).filter(
    (entry): entry is [string, string] => typeof entry[1] === 'string',
  );
  return entries.length > 0 ? Object.fromEntries(entries) : null;
}

/**
 * @description 같은 값이 잠깐 사이에 다시 오면 거르는 함수를 만듭니다.
 *
 * @remarks 알림 하나를 누르면 Firebase와 expo-notifications가 함께 알려 올 수 있어, 같은 화면을 두 번 열지 않게 합니다.
 * @param windowMs 이 시간 안에 같은 값이 오면 거릅니다.
 * @param now 지금 시각(ms)을 주는 함수
 * @returns 처음 온 값이면 `true`를 돌려주는 함수
 * @internal
 */
export function createRepeatFilter(windowMs: number, now: () => number = Date.now) {
  let lastKey: string | null = null;
  let lastAt = 0;

  return (key: string) => {
    const at = now();
    if (key === lastKey && at - lastAt < windowMs) return false;
    lastKey = key;
    lastAt = at;
    return true;
  };
}
