import { useEffect, useRef, useState } from 'react';

import { fakeSendPhoto } from './send-photo';

/**
 * @description 고른 그룹으로 한 번 보내고, 끝나면 알립니다.
 *
 * @remarks
 * 보내는 중에 다시 부르면 무시합니다. 보내는 동안 브라우저 뒤로 가기 등으로 화면이 사라졌으면 끝나도 `onSent`를 부르지 않습니다. 부르면 이미 떠난 화면에서 홈으로 이동하고 내려앉기 신호가 어긋납니다.
 * @param onSent 보내기가 끝나면 고른 그룹 id로 불립니다.
 * @returns 보내는 중인지 `isSending`과 보내는 `send`
 * @internal
 */
export function useSending(onSent: (groupIds: string[]) => void) {
  const [isSending, setIsSending] = useState(false);
  const isMountedRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  async function send(groupIds: string[]) {
    if (isSending || groupIds.length === 0) return;

    setIsSending(true);
    await fakeSendPhoto();
    if (isMountedRef.current) onSent(groupIds);
  }

  return { isSending, send };
}
