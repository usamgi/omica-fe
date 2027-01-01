import { fetchEventSource } from '@microsoft/fetch-event-source';

import { renewAfterUnauthorized } from '@/shared/api/api-fetch';
import { tokenStorage } from '@/shared/auth/token-storage';

const UNAUTHORIZED_STATUS = 401;

/** 같은 와이파이의 사용자들이 한꺼번에 끊겼다 붙을 때 요청 제한을 덜 쓰도록 실패할수록 길게 기다립니다. 세 번째부터는 마지막 값입니다. */
const RETRY_DELAYS_MS = [1_000, 5_000, 30_000];

/** 지웠을 때만 보드를 다시 읽습니다. 다시 올려 바뀐 것(`REPLACED`)은 함께 오는 `new-photo`가 옛 칸을 빼며 넣어 줍니다. */
const DELETED_REASON = 'DELETED';

/** 로그인이 끝나 다시 연결해도 소용없을 때 던져 연결을 멈춥니다. */
class StreamStopped extends Error {}

/** 서버가 닫았거나 연결을 받지 않았을 때 던져 다시 연결로 보냅니다. */
class StreamRetry extends Error {}

/** 친구가 사진에 남긴 것이 바뀌었다는 신호. 바뀐 값은 들어 있지 않아 다시 읽어야 합니다. */
export interface PhotoInteraction {
  roomId: string;
  photoId: string;
  /** `REACTION` 이모티콘을 붙이거나 옮기거나 뗌, `REPLY` 채팅 답글을 쓰거나 지움 */
  kind: 'REACTION' | 'REPLY';
}

interface HomeStreamOptions {
  /** 같은 그룹 친구가 사진을 올렸다는 신호마다 그 그룹 id로 불립니다. id를 읽지 못하면 `null`입니다. */
  onNewPhoto: (roomId: string | null) => void;
  /** 같은 그룹 친구가 사진을 지웠다는 신호마다 그 그룹 id로 불립니다. 다시 올려 바뀐 것에는 불리지 않습니다. */
  onPhotoRemoved: (roomId: string | null) => void;
  /** 같은 그룹 친구가 사진에 이모티콘이나 답글을 남기거나 지웠다는 신호마다 불립니다. 내가 한 것에는 불리지 않습니다. */
  onPhotoInteraction: (interaction: PhotoInteraction) => void;
  /** 연결이 열리면 `true`, 끊기면 `false`로 불립니다. */
  onOpenChange: (isOpen: boolean) => void;
  /** 끊으면 연결을 닫고 다시 연결하지 않습니다. */
  signal: AbortSignal;
}

interface PhotoSignal {
  roomId?: unknown;
  photoId?: unknown;
  kind?: unknown;
  reason?: unknown;
}

/** 신호 내용. 읽지 못하면 `null`입니다. */
function parseSignal(data: string): PhotoSignal | null {
  try {
    const parsed: unknown = JSON.parse(data);
    return typeof parsed === 'object' && parsed !== null ? parsed : null;
  } catch {
    return null;
  }
}

/** 신호가 온 그룹. 읽지 못하면 `null`이라 받는 쪽이 어느 그룹이든 다시 읽습니다. */
function roomIdOf(signal: PhotoSignal | null) {
  return typeof signal?.roomId === 'string' ? signal.roomId : null;
}

/** 내용을 읽지 못하면 지운 것으로 봅니다. 한 번 더 읽는 것이 칸을 남겨 두는 것보다 낫습니다. */
function isDeletion(signal: PhotoSignal | null) {
  return signal === null || signal.reason === DELETED_REASON;
}

/** 어느 사진인지 알 수 없으면 `null`입니다. */
function toInteraction(signal: PhotoSignal | null): PhotoInteraction | null {
  if (typeof signal?.roomId !== 'string' || typeof signal.photoId !== 'string') return null;
  if (signal.kind !== 'REACTION' && signal.kind !== 'REPLY') return null;

  return { roomId: signal.roomId, photoId: signal.photoId, kind: signal.kind };
}

/** 라이브러리는 헤더를 처음 한 번만 만들어, 다시 연결할 때마다 그때의 토큰을 여기서 붙입니다. */
function fetchWithAccessToken(input: RequestInfo | URL, init?: RequestInit) {
  const headers = new Headers(init?.headers);
  const accessToken = tokenStorage.getAccessToken();
  if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`);

  return fetch(input, { ...init, headers });
}

/**
 * @description 홈 실시간 연결(`GET /api/v1/home/stream`)을 열고, 끊기면 다시 연결합니다.
 *
 * @remarks
 * 401이면 재발급하고 다시 연결하며, 로그인이 끝났으면 멈춥니다(안내는 `renewAfterUnauthorized`가 합니다). 서버가 30분 뒤 닫아도 다시 연결합니다. 화면이 안 보일 때 닫는 일은 호출부가 `signal`로 합니다. 라이브러리에 맡기면 다시 연결을 기다리는 중에 숨겼다 열 때 연결이 둘 열립니다.
 * @returns `signal`로 끊거나 로그인이 끝나 멈추면 끝나는 Promise
 * @public
 */
export async function connectHomeStream({
  onNewPhoto,
  onPhotoRemoved,
  onPhotoInteraction,
  onOpenChange,
  signal,
}: HomeStreamOptions) {
  let failureCount = 0;

  try {
    await fetchEventSource(`${import.meta.env.VITE_API_BASE_URL}/api/v1/home/stream`, {
      signal,
      openWhenHidden: true,
      fetch: fetchWithAccessToken,
      async onopen(response) {
        if (response.ok) {
          failureCount = 0;
          onOpenChange(true);
          return;
        }
        if (response.status === UNAUTHORIZED_STATUS) {
          const result = await renewAfterUnauthorized();
          if (result === 'expired') throw new StreamStopped();
        }
        throw new StreamRetry();
      },
      onmessage(message) {
        if (message.event === 'new-photo') onNewPhoto(roomIdOf(parseSignal(message.data)));
        if (message.event === 'photo-removed') {
          const signal = parseSignal(message.data);
          if (isDeletion(signal)) onPhotoRemoved(roomIdOf(signal));
        }
        if (message.event === 'photo-interaction') {
          const interaction = toInteraction(parseSignal(message.data));
          if (interaction) onPhotoInteraction(interaction);
        }
      },
      onclose() {
        throw new StreamRetry();
      },
      onerror(error) {
        onOpenChange(false);
        if (error instanceof StreamStopped) throw error;

        const delay = RETRY_DELAYS_MS[Math.min(failureCount, RETRY_DELAYS_MS.length - 1)];
        failureCount += 1;

        return delay;
      },
    });
  } catch (error) {
    if (!(error instanceof StreamStopped)) throw error;
  }
}
