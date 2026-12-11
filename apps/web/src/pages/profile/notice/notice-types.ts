/** 공지 목록의 한 줄. 서버 `GET /api/v1/notices`의 항목과 같은 모양입니다. */
export interface NoticeSummary {
  noticeId: number;
  title: string;
  /** ISO 8601 시각 */
  createdAt: string;
}

/** 공지 상세. 서버 `GET /api/v1/notices/{noticeId}`의 `data`와 같은 모양입니다. */
export interface NoticeDetail extends NoticeSummary {
  /** 운영자가 입력한 글 그대로. 줄바꿈과 빈 줄이 들어 있습니다. */
  content: string;
}
