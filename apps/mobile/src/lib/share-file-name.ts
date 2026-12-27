/** 공유한 날짜와 시각(기기 시간대)을 넣어, 저장한 곳에서 이름이 겹치지 않는 파일 이름을 만듭니다. */
export function shareFileName(now: Date) {
  const pad = (value: number) => String(value).padStart(2, '0');
  const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

  return `omica-${date}-${time}.png`;
}

/** `shareFileName`이 만든 이름인지 봅니다. */
export function isShareFileName(name: string) {
  return /^omica-\d{8}-\d{6}\.png$/.test(name);
}
