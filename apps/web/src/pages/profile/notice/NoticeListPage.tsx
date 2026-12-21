import { useNavigate } from 'react-router';

import { useNotices } from '@/services/notices/use-notices';
import { useReadAllNotices } from '@/services/notices/use-read-all-notices';
import { TopBar } from '@/shared/ui/top-bar';

import { formatNoticeDate } from './format-notice-date';
import { QueryFallback } from '@/shared/ui/query-fallback';

/**
 * @description 공지사항 목록 화면 (ANN-01)
 *
 * @remarks
 * 프로필의 "공지사항"으로 들어옵니다. 최근 공지가 맨 위이고, 카드를 누르면 공지 상세(ANN-01A)로 갑니다.
 * 목록에 들어오면 서버에 공지를 모두 봤다고 알려 프로필의 빨간 점을 지웁니다. 카드마다 읽음 표시는 없습니다.
 * @name NoticeListPage
 */
export function NoticeListPage() {
  const navigate = useNavigate();
  const notices = useNotices();
  useReadAllNotices();

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <TopBar onBack={() => navigate(-1)} title="공지사항" />
      {notices.data ? (
        <ul aria-label="공지 목록" className="flex flex-col gap-2 px-4">
          {notices.data.map((notice) => (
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
      ) : (
        <QueryFallback
          subject="공지"
          isPending={!notices.error}
          error={notices.error}
          onRetry={() => void notices.refetch()}
        />
      )}
    </main>
  );
}
