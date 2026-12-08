export interface Profile {
  nickname: string;
  avatarUrl: string;
  /** 지금까지 올린 사진 수 */
  photoCount: number;
}

export interface DayPhoto {
  /** 달력 칸에 보이는 그날의 대표 사진 */
  thumbnailUrl: string;
  /** 그날 올린 사진 수. 2장 이상이면 칸 뒤에 카드가 겹쳐 보입니다. */
  count: number;
}

export interface PhotoCalendarMonth {
  year: number;
  /** 1부터 12까지 */
  month: number;
  /** 이 달에 올린 사진 수 */
  photoCount: number;
  /** 날짜(1~31)별 사진. 올리지 않은 날은 없습니다. */
  photosByDay: Partial<Record<number, DayPhoto>>;
}
