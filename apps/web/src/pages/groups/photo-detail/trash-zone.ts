import type { PhotoPoint } from './sticker-placement';

/** 휴지통 동그라미 반지름(64px의 절반) */
const TRASH_RADIUS = 32;

/** 휴지통 상자 바깥 이만큼 안으로 들어오면 '올라감'입니다 (ROM-04c1). */
const HOVER_MARGIN = 12;

/** 휴지통 가운데에서 이 거리부터 가까워질수록 휴지통이 밝아지고 커집니다. */
const REACT_DISTANCE = 240;

/** 휴지통에 가까운 정도. 바탕 흰색과 크기를 정합니다. */
export interface TrashNearness {
  /** 0이면 멀고, 1이면 휴지통 위입니다. */
  progress: number;
  /** 놓으면 지워지는 자리인지 */
  isOver: boolean;
}

/**
 * @description 끄는 손가락이 휴지통에 얼마나 가까운지 셉니다 (ROM-04c, 04c1).
 *
 * @remarks 휴지통 64px 상자에서 바깥 12px 안이면 올라간 상태입니다. 그 밖에서는 가운데에서 240px부터 가까울수록 0에서 1로 커집니다.
 * @param point 손가락의 화면 좌표
 * @param center 휴지통 가운데의 화면 좌표
 */
export function measureTrashNearness(point: PhotoPoint, center: PhotoPoint): TrashNearness {
  const reach = TRASH_RADIUS + HOVER_MARGIN;
  const dx = point.x - center.x;
  const dy = point.y - center.y;
  if (Math.abs(dx) <= reach && Math.abs(dy) <= reach) return { progress: 1, isOver: true };

  const distance = Math.hypot(dx, dy);
  const progress = Math.min(Math.max((REACT_DISTANCE - distance) / (REACT_DISTANCE - reach), 0), 1);
  return { progress, isOver: false };
}
