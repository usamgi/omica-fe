/** 서버 시각(ISO)을 이 기기의 날짜 `YYYY-MM-DD`로 바꿉니다. 개설일 표시에 씁니다. */
export function toLocalDate(isoTime: string) {
  const date = new Date(isoTime);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}
