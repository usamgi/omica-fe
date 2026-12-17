/** 1초, 1분, 1시간, 하루의 밀리초 */
export const SECOND_MS = 1000;
export const MINUTE_MS = 60 * SECOND_MS;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;

/** 오늘의 단어는 한국 시간 자정에 바뀝니다. 기기 시간대와 상관없이 UTC+9로 셉니다. */
export const KST_OFFSET_MS = 9 * HOUR_MS;

/** `Date.getDay()` 순서(일요일이 0)의 요일 한 글자 */
export const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

const pad = (value: number) => String(value).padStart(2, '0');

/** 기기 시간대의 날짜를 `2026-01-05` 모양으로 씁니다. 주소와 API의 날짜에 씁니다. */
export function toDayKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** 한국 시간의 날짜를 `2026-01-05` 모양으로 씁니다. 서버의 미션 날짜(`missionDate`)와 견줄 때 씁니다. */
export function toKstDayKey(nowMs: number) {
  return new Date(nowMs + KST_OFFSET_MS).toISOString().slice(0, 10);
}

/** 기기 시간대의 날짜를 `2026.01.05` 모양으로 씁니다. 화면에 보이는 날짜에 씁니다. */
export function formatDotDate(date: Date) {
  return `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`;
}
