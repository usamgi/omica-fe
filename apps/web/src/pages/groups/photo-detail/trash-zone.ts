import type { PhotoPoint } from './sticker-placement';

/**
 * 휴지통 가운데에서 이 거리 안이면 자석처럼 끌려가 '올라감'이 되고, 놓으면 지워집니다.
 * 시안은 휴지통 상자 바깥 12px(가운데에서 44px)이지만, 근처에만 가도 지울 수 있게 넓혔습니다.
 */
export const MAGNET_RADIUS = 90;

/** 휴지통 가운데에서 이 거리부터 가까워질수록 휴지통이 밝아지고 커집니다. */
const REACT_DISTANCE = 240;

/** 휴지통에 가까운 정도. 바탕 흰색과 크기를 정합니다. */
export interface TrashNearness {
  /** 0이면 멀고, 1이면 휴지통 위입니다. */
  progress: number;
  /** 자석 범위 안이라 놓으면 지워지는 자리인지 */
  isOver: boolean;
}

/**
 * @description 끄는 손가락이 휴지통에 얼마나 가까운지 셉니다 (ROM-04c, 04c1).
 *
 * @remarks 가운데에서 90px 안이면 올라간 상태입니다. 그 밖에서는 240px부터 가까울수록 0에서 1로 커집니다.
 * @param point 손가락의 화면 좌표
 * @param center 휴지통 가운데의 화면 좌표
 */
export function measureTrashNearness(point: PhotoPoint, center: PhotoPoint): TrashNearness {
  const distance = Math.hypot(point.x - center.x, point.y - center.y);
  if (distance <= MAGNET_RADIUS) return { progress: 1, isOver: true };

  const progress = Math.min(
    Math.max((REACT_DISTANCE - distance) / (REACT_DISTANCE - MAGNET_RADIUS), 0),
    1,
  );
  return { progress, isOver: false };
}
