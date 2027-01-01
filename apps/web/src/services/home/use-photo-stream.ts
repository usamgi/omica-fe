import { useEffect, useEffectEvent } from 'react';

import { connectHomeStream, type PhotoInteraction } from './home-stream';

/** 실시간 연결이 끊긴 동안 새 사진을 확인하는 간격. 백엔드가 안내한 값입니다. */
const OFFLINE_POLL_MS = 60_000;

interface PhotoStreamHandlers {
  /** 같은 그룹 친구가 사진을 올리면 그 그룹 id로 불립니다. id를 읽지 못하면 `null`입니다. */
  onNewPhoto?: (roomId: string | null) => void;
  /** 같은 그룹 친구가 사진을 지우면 그 그룹 id로 불립니다. id를 읽지 못하면 `null`입니다. */
  onPhotoRemoved?: (roomId: string | null) => void;
  /** 같은 그룹 친구가 사진에 이모티콘이나 답글을 남기거나 지우면 불립니다. */
  onPhotoInteraction?: (interaction: PhotoInteraction) => void;
  /** 화면에 들어와 처음 열리면 한 번 불립니다. 화면을 떠나 있던 동안과 연결을 기다린 동안의 변화는 신호로 오지 않아, 여기서 맞춰야 합니다. */
  onFirstOpen?: () => void;
  /** 끊겼다 다시 열리면 불립니다. 끊긴 사이의 추가와 삭제를 맞춥니다. 처음 열릴 때는 불리지 않습니다. */
  onReconnect: () => void;
  /** 끊긴 동안 화면이 보이면 60초마다 불립니다. */
  onOfflinePoll: () => void;
}

/**
 * @description 실시간 연결 하나를 열고 닫는 손잡이를 만듭니다.
 *
 * @remarks
 * 이미 열려 있으면 다시 열지 않아 연결이 늘 하나입니다. 닫으면 라이브러리가 기다리던 다시 연결도 함께 멈춥니다.
 */
function createStreamConnection(options: Omit<Parameters<typeof connectHomeStream>[0], 'signal'>) {
  let controller: AbortController | null = null;

  return {
    open() {
      if (controller) return;

      const current = new AbortController();
      controller = current;
      connectHomeStream({ ...options, signal: current.signal }).catch(() =>
        options.onOpenChange(false),
      );
    },
    close() {
      controller?.abort();
      controller = null;
    },
  };
}

/**
 * @description 화면에 있는 동안 친구 사진 실시간 연결(`GET /api/v1/home/stream`)을 열고, 신호를 받는 쪽에 넘깁니다.
 *
 * @remarks
 * 화면이 안 보이면 연결을 닫고 다시 보이면 엽니다. 끊긴 동안은 60초마다 `onOfflinePoll`을, 처음 열리면 `onFirstOpen`을, 끊겼다 다시 열리면 `onReconnect`를 부릅니다. 화면을 떠나면 연결과 확인을 모두 멈춥니다.
 * @public
 */
export function usePhotoStream(handlers: PhotoStreamHandlers) {
  const handleNewPhoto = useEffectEvent((roomId: string | null) => handlers.onNewPhoto?.(roomId));
  const handlePhotoRemoved = useEffectEvent((roomId: string | null) =>
    handlers.onPhotoRemoved?.(roomId),
  );
  const handlePhotoInteraction = useEffectEvent((interaction: PhotoInteraction) =>
    handlers.onPhotoInteraction?.(interaction),
  );
  const handleFirstOpen = useEffectEvent(() => handlers.onFirstOpen?.());
  const handleReconnect = useEffectEvent(handlers.onReconnect);
  const handleOfflinePoll = useEffectEvent(handlers.onOfflinePoll);

  useEffect(() => {
    let pollTimer: ReturnType<typeof setInterval> | undefined;
    let hasOpened = false;

    function handleOpenChange(isOpen: boolean) {
      if (isOpen) {
        clearInterval(pollTimer);
        pollTimer = undefined;
        if (hasOpened) handleReconnect();
        else handleFirstOpen();
        hasOpened = true;
        return;
      }

      pollTimer ??= setInterval(() => {
        if (document.visibilityState === 'visible') handleOfflinePoll();
      }, OFFLINE_POLL_MS);
    }

    const connection = createStreamConnection({
      onNewPhoto: (roomId) => handleNewPhoto(roomId),
      onPhotoRemoved: (roomId) => handlePhotoRemoved(roomId),
      onPhotoInteraction: (interaction) => handlePhotoInteraction(interaction),
      onOpenChange: handleOpenChange,
    });

    function handleVisibilityChange() {
      if (document.visibilityState === 'visible') connection.open();
      else connection.close();
    }

    handleVisibilityChange();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      connection.close();
      clearInterval(pollTimer);
    };
  }, []);
}
