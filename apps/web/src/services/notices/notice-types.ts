/** 공지 목록의 한 줄. 서버 `GET /api/v1/notices`의 항목입니다. */
export interface NoticeSummary {
  noticeId: number;
  title: string;
  /** ISO 8601 시각 */
  createdAt: string;
  /** 마지막으로 공지 목록을 본 뒤 올라온 공지면 `true` */
  isNew: boolean;
}

/** 공지 상세. 서버 `GET /api/v1/notices/{noticeId}`의 `data`입니다. */
export interface NoticeDetail {
  noticeId: number;
  title: string;
  /** 운영자가 입력한 글 그대로. 줄바꿈과 빈 줄이 들어 있습니다. */
  content: string;
  /** ISO 8601 시각 */
  createdAt: string;
}

/** 서버 `GET /api/v1/notices/unread`의 `data`입니다. */
export interface NoticeUnreadResponse {
  /** 마지막으로 공지 목록을 본 뒤 올라온 공지가 있으면 `true` */
  hasUnread: boolean;
}
