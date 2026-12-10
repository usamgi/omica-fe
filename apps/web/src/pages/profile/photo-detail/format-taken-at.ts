/** 찍은 때를 Top Bar의 날짜와 시간으로 바꿉니다. 예: `11월 10일 · 오후 3:12` */
export function formatTakenAt(takenAt: string) {
  const date = new Date(takenAt);
  const hours = date.getHours();
  const period = hours < 12 ? '오전' : '오후';
  const hour12 = hours % 12 || 12;
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${date.getMonth() + 1}월 ${date.getDate()}일 · ${period} ${hour12}:${minutes}`;
}
