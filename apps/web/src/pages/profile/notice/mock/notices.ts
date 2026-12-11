import type { NoticeDetail } from '@/pages/profile/notice/notice-types';

/** 공지 API가 붙기 전까지 쓰는 공지입니다. 최근 공지가 맨 앞입니다. */
export const MOCK_NOTICES: NoticeDetail[] = [
  {
    noticeId: 7,
    title: '서비스 이용약관 및 개인정보 처리방침 개정 안내 (2027년 3월 1일 시행)',
    createdAt: '2027-02-28T10:00:00+09:00',
    content:
      '안녕하세요, 오미카입니다.\n\n서비스 이용약관과 개인정보 처리방침이 2027년 3월 1일부터 아래와 같이 바뀝니다.\n\n1. 사진 보관 기간 안내 추가\n2. 탈퇴한 계정의 정보 삭제 시점 변경\n\n바뀐 내용은 설정 > 이용약관에서 확인할 수 있어요.\n시행일 이후에도 서비스를 계속 이용하시면 바뀐 약관에 동의한 것으로 봅니다.',
  },
  {
    noticeId: 6,
    title: '오늘의 미션 알림 설정 안내',
    createdAt: '2027-02-27T10:00:00+09:00',
    content:
      '안녕하세요, 오미카입니다.\n\n오늘의 단어가 도착하면 알림으로 알려드려요.\n알림을 받고 싶지 않다면 설정 > 알림 받기를 꺼 주세요.\n\n알림이 오지 않는다면 휴대폰 설정에서\n오미카 알림이 켜져 있는지 확인해 주세요.',
  },
  {
    noticeId: 5,
    title: '서비스 이용 중 불편한 점이 있다면 알려주세요!',
    createdAt: '2027-02-26T10:00:00+09:00',
    content:
      '오미카를 쓰면서 불편했던 점이나 바라는 기능이 있다면\n프로필 > 피드백 보내기로 알려주세요.\n\n보내주신 의견은 모두 읽고 서비스에 반영할게요.',
  },
  {
    noticeId: 4,
    title: '그룹 초대 기능이 추가되었어요',
    createdAt: '2027-02-24T10:00:00+09:00',
    content:
      '이제 초대 링크와 QR코드로 친구를 그룹에 초대할 수 있어요.\n그룹 한 곳에는 10명까지 함께할 수 있어요.',
  },
  {
    noticeId: 3,
    title: '설 연휴 고객센터 운영 안내',
    createdAt: '2027-02-23T10:00:00+09:00',
    content:
      '설 연휴 동안 고객센터 답변이 늦어질 수 있어요.\n연휴가 끝나면 받은 순서대로 답변드릴게요.',
  },
  {
    noticeId: 2,
    title: '서버 점검 안내 (2월 22일 새벽 2시~4시)',
    createdAt: '2027-02-22T10:00:00+09:00',
    content:
      '더 안정적인 서비스를 위해 서버를 점검해요.\n\n점검 시간: 2월 22일 새벽 2시 ~ 4시\n점검 중에는 사진을 올리거나 볼 수 없어요.',
  },
  {
    noticeId: 1,
    title: '오미카에 오신 것을 환영해요',
    createdAt: '2027-02-20T10:00:00+09:00',
    content:
      '오늘의 단어에 맞는 사진을 찍고\n그룹 친구들의 사진을 나란히 모아 보세요.\n\n매일 자정에 새 단어가 도착해요.',
  },
];

/** 주소의 공지 번호로 목 공지를 찾습니다. 없거나 숫자가 아니면 `undefined`입니다. */
export function findMockNotice(noticeId: string | undefined) {
  return MOCK_NOTICES.find((notice) => String(notice.noticeId) === noticeId);
}

/** 아직 안 본 새 공지가 있는지. 공지 API가 붙기 전에는 늘 있는 것으로 시작합니다. */
export const MOCK_HAS_NEW_NOTICE = true;
