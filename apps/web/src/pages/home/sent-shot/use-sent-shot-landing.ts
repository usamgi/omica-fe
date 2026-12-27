import { useEffect, useState } from 'react';

import type { HomeBoard } from '@/pages/home/home-types';
import { useTodayShotStore } from '@/shared/stores/today-shot';

import { isSentShotOfDay, withSentShot } from './with-sent-shot';

/**
 * @description 촬영 화면에서 보낸 사진을 프레임 보드에 넣고, 보낸 뒤 처음이면 내려앉게 합니다.
 *
 * @remarks
 * 보낸 뒤 처음 그려진 홈에서만 내려앉고, 그때 스토어에 모션을 틀었다고 남겨 다시 들어와도 반복되지 않습니다. 이때 친구 사진은 처음에 닫아 두었다가 다음 프레임에 서버의 열림 상태로 돌려 덮개가 걷히게 합니다. 보낸 날이 보드의 미션 날짜와 다르면(자정이 지남) 보낸 사진을 그리지 않고 서버 보드를 그대로 그립니다.
 * @param board 서버에서 읽은 보드. 개발 서버에서는 `?mock=`의 가짜 보드나 개발 패널이 바꾼 보드
 * @param shotCount 홈에서 찍은 횟수(개발 패널)
 * @returns 그릴 프레임 보드 `shownBoard`, 내려앉는 모션을 틀 횟수 `landingCount`(늘 때마다 모션이 한 번 돕니다), 이번에 보낸 뒤 처음 그려진 홈인지 `isLanding`
 * @internal
 */
export function useSentShotLanding(board: HomeBoard, shotCount: number) {
  const sent = useTodayShotStore((state) => state.sent);
  const isSentToday = sent !== null && isSentShotOfDay(sent.dayKey, board.missionDate);
  const sentPhotoUrl = isSentToday ? sent.photoUrl : null;
  const [hasPendingLanding] = useState(() => {
    const { sendCount, landedCount } = useTodayShotStore.getState();

    return sendCount > landedCount;
  });
  const isLanding = hasPendingLanding && sentPhotoUrl !== null;
  const [areFriendsOpen, setAreFriendsOpen] = useState(!isLanding);

  useEffect(() => {
    if (!hasPendingLanding) return;

    useTodayShotStore.getState().markLanded();
    const frame = requestAnimationFrame(() => setAreFriendsOpen(true));

    return () => cancelAnimationFrame(frame);
  }, [hasPendingLanding]);

  return {
    shownBoard: sentPhotoUrl ? withSentShot(board, sentPhotoUrl, areFriendsOpen) : board,
    landingCount: shotCount + (isLanding ? 1 : 0),
    isLanding,
  };
}
