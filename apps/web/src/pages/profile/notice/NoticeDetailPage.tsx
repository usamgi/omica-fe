import { Navigate, useParams } from 'react-router';

import { useNotice } from '@/services/notices/use-notice';
import { ApiError } from '@/shared/api/api-fetch';
import { useGoBack } from '@/shared/hooks/use-go-back';
import { QueryFallback } from '@/shared/ui/query-fallback';
import { TopBar } from '@/shared/ui/top-bar';

import { formatNoticeDate } from './format-notice-date';

const NOT_FOUND_STATUS = 404;

/** 주소의 공지 번호를 숫자로 바꿉니다. 양의 정수가 아니면 `undefined`입니다. */
function parseNoticeId(noticeId: string | undefined) {
  const id = Number(noticeId);
  return Number.isInteger(id) && id > 0 ? id : undefined;
}

/**
 * @description 공지 상세 화면 (ANN-01A)
 *
 * @remarks
 * 공지 목록에서 카드를 눌러 들어옵니다. 본문은 운영자가 입력한 줄바꿈과 빈 줄을 그대로 보여 주고, 길면 화면이 세로로 스크롤됩니다.
 * 번호가 숫자가 아니거나 서버에 없는 공지(404)면 공지 목록으로 보냅니다.
 * @name NoticeDetailPage
 */
export function NoticeDetailPage() {
  const goBack = useGoBack('/profile/notices');
  const noticeId = parseNoticeId(useParams().noticeId);
  const notice = useNotice(noticeId);
  const isNotFound = notice.error instanceof ApiError && notice.error.status === NOT_FOUND_STATUS;

  if (noticeId === undefined || isNotFound) return <Navigate to="/profile/notices" replace />;

  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <TopBar onBack={goBack} title="공지사항" />
      {notice.data ? (
        <div className="px-4">
          {/* 목록 카드처럼 테두리는 안쪽 선이라 inset-ring으로 그린다 */}
          <article className="flex flex-col gap-4 rounded-3xl bg-white p-5 inset-ring inset-ring-grey-100">
            <div className="flex flex-col gap-1">
              <h2 className="text-body-l-semibold break-all text-grey-900">{notice.data.title}</h2>
              <time
                dateTime={notice.data.createdAt}
                className="text-caption-m-medium text-grey-500"
              >
                {formatNoticeDate(notice.data.createdAt)}
              </time>
            </div>
            <p className="text-body-s-medium break-all whitespace-pre-wrap text-grey-700">
              {notice.data.content}
            </p>
          </article>
        </div>
      ) : (
        <QueryFallback
          subject="공지"
          isPending={!notice.error}
          error={notice.error}
          onRetry={() => void notice.refetch()}
        />
      )}
    </main>
  );
}
