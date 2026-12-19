export interface MissionResponse {
  dailyMissionId: number;
  word: string;
  /** 미션 날짜(`YYYY-MM-DD`, 한국 시간) */
  missionDate: string;
  /** 오늘 키워드 등장 인터랙션을 이미 봤는지. 한국 시간 자정이 지나 새 미션이 되면 다시 `false`입니다. */
  seen: boolean;
}
