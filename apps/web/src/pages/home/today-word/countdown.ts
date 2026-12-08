const SECOND_MS = 1000;
const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 60 * SECONDS_PER_MINUTE;
const DAY_MS = 24 * 60 * 60 * SECOND_MS;
/** 오늘의 단어는 한국 시간 자정에 바뀝니다. 기기 시간대와 상관없이 UTC+9로 셉니다. */
const KST_OFFSET_MS = 9 * 60 * 60 * SECOND_MS;

/**
 * @description 한국 시간 자정까지 남은 시간을 밀리초로 돌려줍니다.
 *
 * @param nowMs 지금 시각(`Date.now()`)
 * @returns 1 이상 하루 이하의 밀리초. 정확히 자정이면 하루입니다.
 * @internal
 */
export function msUntilKstMidnight(nowMs: number) {
  return DAY_MS - ((nowMs + KST_OFFSET_MS) % DAY_MS);
}

/**
 * @description 남은 시간을 `12:02:12` 모양으로 바꿉니다.
 *
 * @param remainingMs 남은 밀리초. 초 아래는 버립니다.
 * @internal
 */
export function formatCountdown(remainingMs: number) {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / SECOND_MS));
  const hours = Math.floor(totalSeconds / SECONDS_PER_HOUR);
  const minutes = Math.floor((totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;

  return [hours, minutes, seconds].map((unit) => String(unit).padStart(2, '0')).join(':');
}
