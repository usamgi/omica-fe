import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';

/** 맨 아래에서 이만큼(px) 안이면 새 메시지를 따라 내려갑니다. */
const BOTTOM_TOLERANCE = 80;
/** 맨 위에서 이만큼(px) 남았을 때 이전 대화를 미리 읽습니다. */
const TOP_THRESHOLD = 300;

interface ChatScrollOptions {
  /** 지금 그려진 첫 메시지와 마지막 메시지. 아직 읽는 중이거나 대화가 없으면 `undefined` */
  firstId: number | undefined;
  lastId: number | undefined;
  /** 아래에 아직 안 읽어 온 대화가 있습니다. 이때는 새로 붙는 대화를 따라 내려가지 않아 안 읽은 메시지를 건너뛰지 않습니다. */
  hasNext: boolean;
  /** 들어올 때 맨 위에 보일 메시지. 없으면 읽던 곳부터 시작합니다. */
  startId: number | undefined;
  /** 떠날 때의 스크롤 자리. 있으면 `startId`보다 앞서 이 자리에서 시작합니다. */
  restoredTop: number | undefined;
  /** 스크롤 칸 위에 붙어 대화를 가리는 배너와 날짜의 높이(px) */
  pinnedHeight: number;
  /** 맨 위에 가까워질 때와, 이전 대화가 붙은 뒤에도 맨 위에 가까울 때 불립니다. */
  onReachTop: () => void;
  /** 맨 아래에 닿으면 불립니다. 여러 번 불릴 수 있습니다. */
  onReachBottom: () => void;
  /** 끝까지 보인 가장 최근 메시지 id로 불립니다. */
  onSeen: (messageId: number) => void;
  /** 화면을 떠날 때 그 순간의 스크롤 자리로 불립니다. */
  onLeave: (scrollTop: number) => void;
}

/** 소수점 좌표가 반올림되며 생기는 차이(px) */
const SUBPIXEL_TOLERANCE = 1;

/** 끝까지 보인 마지막 메시지. 화면보다 긴 메시지도 읽을 수 있게 아래 끝만 봅니다. */
function lastSeenId(scroller: HTMLElement) {
  const { bottom } = scroller.getBoundingClientRect();
  const rows = scroller.querySelectorAll<HTMLElement>('[data-message-id]');
  for (let index = rows.length - 1; index >= 0; index -= 1) {
    if (rows[index].getBoundingClientRect().bottom <= bottom + SUBPIXEL_TOLERANCE) {
      return Number(rows[index].dataset.messageId);
    }
  }
  return undefined;
}

/**
 * @description 대화 목록의 스크롤 자리를 맡습니다.
 *
 * @remarks
 * 돌아왔으면 `restoredTop`에서 시작합니다. 새로 들어왔으면 `startId`의 메시지가, 없으면 `[data-read-line]`(여기까지 읽었어요)이 보이게, 없으면 맨 아래에서 시작합니다. 이전 대화가 위에 붙으면 보던 자리를 지키고, 맨 아래에 있었으면 새 메시지와 키보드를 따라 내려갑니다.
 * `isAwayFromLatest`는 한 화면 넘게 올라가면 `true`가 되고, 맨 아래에 닿을 때까지 그대로입니다.
 * `scrollerRef`는 스크롤되는 칸에, `contentRef`는 그 안의 대화 전체에 답니다. 스크롤 칸에는 `overflow-anchor: none`이 있어야 브라우저가 자리를 한 번 더 옮기지 않습니다.
 */
export function useChatScroll({
  firstId,
  lastId,
  hasNext,
  startId,
  restoredTop,
  pinnedHeight,
  onReachTop,
  onReachBottom,
  onSeen,
  onLeave,
}: ChatScrollOptions) {
  const [isAwayFromLatest, setIsAwayFromLatest] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const isFollowingRef = useRef(true);
  const isCatchingUpRef = useRef(false);
  const isNearTopRef = useRef(false);
  const shownRef = useRef<{ firstId: number; height: number } | null>(null);

  const report = () => {
    const scroller = scrollerRef.current;
    if (!scroller || firstId === undefined) return;

    const remaining = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
    const isAtBottom = remaining <= BOTTOM_TOLERANCE;
    if (!isAtBottom) isCatchingUpRef.current = false;
    isFollowingRef.current = isAtBottom && (!hasNext || isCatchingUpRef.current);
    const isAtLatest = remaining <= SUBPIXEL_TOLERANCE && !hasNext;
    setIsAwayFromLatest(
      (isAway) => !isAtLatest && (isAway || hasNext || remaining > scroller.clientHeight),
    );
    if (isAtBottom) onReachBottom();

    // 읽기에 실패했을 때 스크롤할 때마다 다시 요청하지 않게 가까워지는 순간에만 부른다
    const isNearTop = scroller.scrollTop <= TOP_THRESHOLD;
    if (isNearTop && !isNearTopRef.current) onReachTop();
    isNearTopRef.current = isNearTop;

    const seenId = lastSeenId(scroller);
    if (seenId !== undefined) onSeen(seenId);
  };
  const reportFromEffect = useEffectEvent(report);

  const placeOnEnter = useEffectEvent((scroller: HTMLElement) => {
    if (restoredTop !== undefined) {
      scroller.scrollTop = restoredTop;
      return;
    }
    const start =
      scroller.querySelector(`[data-message-id="${startId}"]`) ??
      scroller.querySelector('[data-read-line]');
    if (!start) {
      scroller.scrollTop = scroller.scrollHeight;
      return;
    }
    const top = start.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
    scroller.scrollTop += top - pinnedHeight;
  });

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    const content = contentRef.current;
    if (!scroller || !content || firstId === undefined) return;

    const shown = shownRef.current;
    const height = content.offsetHeight;
    if (!shown) placeOnEnter(scroller);
    else if (shown.firstId !== firstId) {
      scroller.scrollTop += height - shown.height;
      isNearTopRef.current = false;
    } else if (isFollowingRef.current) scroller.scrollTop = scroller.scrollHeight;

    shownRef.current = { firstId, height };
    reportFromEffect();
  }, [firstId, lastId]);

  const leave = useEffectEvent(onLeave);
  // 일반 effect의 정리는 스크롤 칸이 화면에서 빠진 뒤라 자리가 0으로 읽힌다
  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    return () => {
      if (scroller) leave(scroller.scrollTop);
    };
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() => {
      if (isFollowingRef.current) scroller.scrollTop = scroller.scrollHeight;
      reportFromEffect();
    });
    observer.observe(scroller);
    return () => observer.disconnect();
  }, []);

  /** 맨 아래로 내려가고, 이어서 붙는 메시지도 따라 내려가게 합니다. */
  const scrollToBottom = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    isCatchingUpRef.current = true;
    isFollowingRef.current = true;
    scroller.scrollTop = scroller.scrollHeight;
    // 이미 맨 아래면 스크롤 이벤트가 오지 않아, 남은 대화를 이어 읽게 직접 부른다
    report();
  };

  return { scrollerRef, contentRef, isAwayFromLatest, onScroll: report, scrollToBottom };
}
