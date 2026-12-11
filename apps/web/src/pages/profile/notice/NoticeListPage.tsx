import { useNavigate } from 'react-router';

import { TopBar } from '@/shared/ui/top-bar';

import { formatNoticeDate } from './format-notice-date';
import { MOCK_NOTICES } from './mock/notices';

/**
 * @description 공지사항 목록 화면 (ANN-01)
 *
 * @remarks
 * 프로필의 "공지사항"으로 들어옵니다. 최근 공지가 맨 위이고, 카드를 누르면 공지 상세(ANN-01A)로 갑니다.
 * 읽음과 안 읽음은 구분하지 않습니다(12/11 확정). 공지 API가 붙기 전에는 `mock/notices.ts`를 보여 줍니다.
 * @name NoticeListPage
 */
export function NoticeListPage() {
  const navigate = useNavigate();

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <TopBar onBack={() => navigate(-1)} title="공지사항" />
      <ul aria-label="공지 목록" className="flex flex-col gap-2 px-4">
        {MOCK_NOTICES.map((notice) => (
          <li key={notice.noticeId}>
            {/* 시안의 테두리는 안쪽 선이라 카드 높이에 더해지지 않는다. border 대신 inset-ring으로 그린다 */}
            <button
              type="button"
              onClick={() => navigate(`/profile/notices/${notice.noticeId}`)}
              className="flex w-full flex-col rounded-3xl bg-white p-4 text-left inset-ring inset-ring-grey-100"
            >
              <span className="text-body-s-semibold break-all text-grey-900">{notice.title}</span>
              <time dateTime={notice.createdAt} className="text-caption-m-medium text-grey-500">
                {formatNoticeDate(notice.createdAt)}
              </time>
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
