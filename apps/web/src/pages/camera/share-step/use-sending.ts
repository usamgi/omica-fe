import { useEffect, useRef, useState } from 'react';

import { useSendTodayPhoto } from '@/services/photos/use-send-today-photo';
import { useToast } from '@/shared/ui/toast';

import { fitsUploadLimit, makeThumbnail } from './make-thumbnail';

interface SendingOptions {
  /** 찍은 JPEG 원본 */
  photo: Blob;
  caption: string;
  /** 사진을 찍을 때의 미션 id. 아직 못 읽었으면 `null`이고 보내지 않습니다. */
  dailyMissionId: number | null;
  /** 서버에 등록되면 고른 그룹 id와 보내기를 시작한 시각(`Date.now()`)으로 불립니다. */
  onSent: (groupIds: string[], sentAt: number) => void;
}

type SendingPhase = 'idle' | 'uploading' | 'registering';

async function prepareThumbnail(photo: Blob) {
  try {
    return await makeThumbnail(photo);
  } catch {
    return null;
  }
}

/**
 * @description 고른 그룹으로 오늘 사진을 한 번 보내고, 끝나면 알립니다.
 *
 * @remarks
 * 썸네일을 만들어 크기를 확인한 뒤 서버로 보냅니다. 실패하면 다시 누를 수 있고, 서버 실패 토스트는 `MutationCache`가 띄웁니다. 올리는 동안 화면이 사라지면 전송을 끊고, 등록하는 동안 사라졌으면 끝나도 `onSent`를 부르지 않습니다.
 * @returns 보내는 중인지 `isSending`, 등록 요청이 나가 더는 취소할 수 없는지 `isRegistering`, 보내는 `send`, 올리기를 끊는 `cancel`
 * @internal
 */
export function useSending({ photo, caption, dailyMissionId, onSent }: SendingOptions) {
  const [phase, setPhase] = useState<SendingPhase>('idle');
  const isMountedRef = useRef(false);
  const uploadRef = useRef<AbortController | null>(null);
  const { mutate } = useSendTodayPhoto();
  const showToast = useToast();

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      uploadRef.current?.abort();
    };
  }, []);

  async function send(groupIds: string[]) {
    if (phase !== 'idle' || groupIds.length === 0 || dailyMissionId === null) return;

    const sentAt = Date.now();
    const { signal } = (uploadRef.current = new AbortController());
    setPhase('uploading');
    const thumbnail = await prepareThumbnail(photo);
    if (!isMountedRef.current || signal.aborted) return;

    if (!thumbnail || !fitsUploadLimit(photo, thumbnail)) {
      setPhase('idle');
      showToast('사진을 보낼 수 없어요. 다시 찍어 주세요', { hasCheck: false });
      return;
    }

    const onRegister = () => setPhase('registering');
    mutate(
      { photo, thumbnail, dailyMissionId, roomIds: groupIds, caption, signal, onRegister },
      {
        onSuccess: () => {
          if (isMountedRef.current) onSent(groupIds, sentAt);
        },
        onError: () => setPhase('idle'),
      },
    );
  }

  return {
    isSending: phase !== 'idle',
    isRegistering: phase === 'registering',
    send,
    cancel: () => uploadRef.current?.abort(),
  };
}
