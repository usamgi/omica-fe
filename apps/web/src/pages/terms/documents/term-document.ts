/** 약관 본문의 한 덩어리. 문자열은 문단이고, 나머지는 번호 목록, 점 목록, 표입니다. */
export type TermBlock =
  | string
  | { ol: readonly string[] }
  | { ul: readonly string[] }
  | { table: { head: readonly string[]; rows: readonly (readonly string[])[] } };

/** 약관의 한 조. 머리말처럼 조 제목이 없는 덩어리는 `heading`을 비웁니다. */
export interface TermSection {
  heading?: string;
  blocks: readonly TermBlock[];
}
