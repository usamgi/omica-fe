import { useEffect, useEffectEvent, useRef } from 'react';

import { useReadChat } from '@/services/chat/use-read-chat';

/** 스크롤하는 동안 메시지마다 요청하지 않게 멈춘 뒤 한 번만 보냅니다. */
const REPORT_DELAY_MS = 500;

/**
 * @description 화면에 보인 가장 최근 메시지를 서버에 알리는 함수를 돌려줍니다.
 *
 * @remarks 이미 읽은 메시지는 보내지 않습니다. 기다리는 중에 화면을 떠나면 바로 보냅니다.
 * @param lastReadId 들어왔을 때 이미 읽은 마지막 메시지
 */
export function useReportSeen(roomId: string, lastReadId: number) {
  const { mutate: read } = useReadChat(roomId);
  const seenIdRef = useRef(0);
  const reportedIdRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const flush = () => {
    clearTimeout(timerRef.current);
    if (seenIdRef.current <= Math.max(reportedIdRef.current, lastReadId)) return;
    reportedIdRef.current = seenIdRef.current;
    read(seenIdRef.current);
  };
  const flushOnLeave = useEffectEvent(flush);
  useEffect(() => () => flushOnLeave(), []);

  return (messageId: number) => {
    if (messageId <= seenIdRef.current) return;
    seenIdRef.current = messageId;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(flush, REPORT_DELAY_MS);
  };
}
