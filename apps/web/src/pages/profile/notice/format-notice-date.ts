/** 공지를 올린 때를 `2027.02.27` 모양으로 씁니다. 날짜는 기기 시간대 기준입니다. */
export function formatNoticeDate(createdAt: string) {
  const date = new Date(createdAt);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}.${month}.${day}`;
}
