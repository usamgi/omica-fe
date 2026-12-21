import { formatDotDate } from '@/shared/lib/date';

/** 공지를 올린 때를 `2027.02.27` 모양으로 씁니다. 날짜는 기기 시간대 기준입니다. */
export function formatNoticeDate(createdAt: string) {
  return formatDotDate(new Date(createdAt));
}
