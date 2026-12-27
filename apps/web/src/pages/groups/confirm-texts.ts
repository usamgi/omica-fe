/** 사진 상세와 그룹 채팅의 메뉴에서 띄우는 확인 팝업의 글과 알림 (ROM-04r2, 04t1, 04t2, 04t3, 04u1, 04u3) */

export const REPORTED_MESSAGE = '신고가 접수됐어요';
export const PHOTO_DELETED_MESSAGE = '사진을 지웠어요';
const REPORT_DESCRIPTION = '운영팀이 확인하고 조치해요\n누가 신고했는지는 알리지 않아요';

/** 댓글 신고 확인 (ROM-04u1) */
export const REPORT_COMMENT_TEXT = {
  title: '이 댓글을 신고할까요?',
  description: REPORT_DESCRIPTION,
  confirmLabel: '신고',
};

/** 사진 신고 확인 (ROM-04t1) */
export const REPORT_PHOTO_TEXT = {
  title: '이 사진을 신고할까요?',
  description: REPORT_DESCRIPTION,
  confirmLabel: '신고',
};

/** 내 사진 삭제 확인 (ROM-04r2) */
export const DELETE_PHOTO_TEXT = {
  title: '사진을 지울까요?',
  description: '이 그룹에 붙은 반응과 댓글도 함께 지워져요\n자정 전까지 다시 찍을 수 있어요',
  confirmLabel: '삭제',
};

/** 차단 확인 (ROM-04t3, 04u3) */
export function blockText(name: string) {
  return {
    title: `${name}님을 차단할까요?`,
    description: `서로의 사진과 반응, 댓글이 안 보여요\n${name}님에게는 알리지 않아요`,
    confirmLabel: '차단',
  };
}
