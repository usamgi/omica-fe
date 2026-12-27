import type { RoomPhotoResponse } from '@/services/photos/photo-types';
import { WEEKDAYS } from '@/shared/lib/date';

/** 공유 프레임에 놓는 사진 한 장 */
export interface SharePhoto {
  id: string;
  name: string;
  url: string;
}

/** 공유 프레임 3종이 똑같이 받는 내용 */
export interface ShareFrameProps {
  groupName: string;
  word: string;
  /** `YYYY-MM-DD` */
  date: string;
  /** 1~10장 */
  photos: SharePhoto[];
}

/**
 * @description 그날 올라온 사진을 공유 프레임에 놓을 순서로 바꿉니다. 내 사진이 맨 앞이고 나머지는 받은 순서입니다.
 *
 * @remarks
 * 저장 이미지에서는 사진 폭이 최대 952px이라 400px 썸네일은 흐립니다. 원본을 쓰고, 없을 때만 썸네일을 씁니다.
 * 가려진 사진은 공유 이미지로 새어 나가지 않게 뺍니다.
 */
export function toSharePhotos(photos: readonly RoomPhotoResponse[]): SharePhoto[] {
  const opened = photos.filter((photo) => photo.isOpen);
  return [
    ...opened.filter((photo) => photo.isMine),
    ...opened.filter((photo) => !photo.isMine),
  ].map((photo) => ({
    id: photo.photoId,
    name: photo.isMine ? '나' : photo.author.nickname,
    url: photo.originalUrl ?? photo.thumbnailUrl,
  }));
}

/** `2026-11-05`를 `우리들의 11월 5일`로 바꿉니다. */
export function formatOurDate(date: string) {
  const [, month, day] = date.split('-').map(Number);
  return `우리들의 ${month}월 ${day}일`;
}

/** `2026-11-26`을 `2026.11.26 (목)`으로 바꿉니다. */
export function formatWeekdayDate(date: string) {
  const weekday = WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];
  return `${date.replaceAll('-', '.')} (${weekday})`;
}

/** 두 줄로 놓을 때 이름표를 붙일 쪽. 오른쪽 줄 사진만 오른쪽입니다. */
export function nameChipSide(index: number) {
  return index % 2 === 1 ? 'right' : 'left';
}

/** 창문에 낀 김의 낙서. 첫 사진은 하트, 마지막 사진은 스마일이고 한 장뿐이면 하트만 있습니다. */
export function windowDoodle(index: number, count: number) {
  if (index === 0) return 'heart';
  if (index === count - 1) return 'smile';
  return null;
}
