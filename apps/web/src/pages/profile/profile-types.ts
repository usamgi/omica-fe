export interface Profile {
  nickname: string;
  /** 프로필 사진. 기본 이미지면 `null`이고 닉네임 첫 글자를 보여 줍니다. */
  avatarUrl: string | null;
  /** 지금까지 올린 사진 수 */
  photoCount: number;
}

export interface DayPhoto {
  /** 달력 칸에 보이는 그날의 대표 사진 */
  thumbnailUrl: string;
  /** 그날 올린 사진 수. 2장 이상이면 칸 뒤에 카드가 겹쳐 보입니다. */
  count: number;
}

export interface DetailPhoto {
  id: string;
  url: string;
  /** 사진 위에 보이는 한마디. 21자까지이고, 없으면 `null`이라 칩을 그리지 않습니다. */
  caption: string | null;
  /** 올린 때. ISO 8601 */
  takenAt: string;
}

/** 사진 상세에서 넘겨 보는 하루치 사진 */
export interface PhotoDay {
  /** 그날의 단어 */
  word: string;
  /** 올린 순서대로. 1장 이상입니다. */
  photos: DetailPhoto[];
}

/** 사진 달력에 보이는 달 */
export interface CalendarMonth {
  year: number;
  /** 1부터 12까지 */
  month: number;
}

/** 사진 달력 한 달의 사진 */
export interface CalendarPhotos {
  /** 이 달에 올린 사진 수 */
  photoCount: number;
  /** 날짜(1~31)별 사진. 올리지 않은 날은 없습니다. */
  photosByDay: Partial<Record<number, DayPhoto>>;
}
