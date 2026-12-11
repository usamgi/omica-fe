import { Navigate, useNavigate, useParams } from 'react-router';

import { TopBar } from '@/shared/ui/top-bar';

import { formatNoticeDate } from './format-notice-date';
import { findMockNotice } from './mock/notices';

/**
 * @description 공지 상세 화면 (ANN-01A)
 *
 * @remarks
 * 공지 목록에서 카드를 눌러 들어옵니다. 본문은 운영자가 입력한 줄바꿈과 빈 줄을 그대로 보여 주고, 길면 화면이 세로로 스크롤됩니다.
 * 없는 공지 번호로 들어오면 공지 목록으로 보냅니다.
 * @name NoticeDetailPage
 */
export function NoticeDetailPage() {
  const navigate = useNavigate();
  const { noticeId } = useParams();
  const notice = findMockNotice(noticeId);

  if (!notice) return <Navigate to="/profile/notices" replace />;

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <TopBar onBack={() => navigate(-1)} title="공지사항" />
      <div className="px-4">
        {/* 목록 카드처럼 테두리는 안쪽 선이라 inset-ring으로 그린다 */}
        <article className="flex flex-col gap-4 rounded-3xl bg-white p-5 inset-ring inset-ring-grey-100">
          <div className="flex flex-col gap-1">
            <h2 className="text-body-l-semibold break-all text-grey-900">{notice.title}</h2>
            <time dateTime={notice.createdAt} className="text-caption-m-medium text-grey-500">
              {formatNoticeDate(notice.createdAt)}
            </time>
          </div>
          <p className="text-body-s-medium break-all whitespace-pre-wrap text-grey-700">
            {notice.content}
          </p>
        </article>
      </div>
    </main>
  );
}
