import { Navigate, useNavigate, useParams } from 'react-router';

import { BottomCta } from '@/shared/ui/bottom-cta';
import { TopBar } from '@/shared/ui/top-bar';

import { findTermWithDetail } from './terms';
import { TermBodyPlaceholder } from './TermBodyPlaceholder';
import { useTermsAgreementStore } from './terms-store';

/**
 * @description 약관 항목의 > 를 누르면 여는 약관 본문 화면
 *
 * @remarks
 * 본문은 약관 웹 페이지를 iframe으로 띄웁니다. 주소가 정해지기 전에는 자리 표시를 보여 줍니다. 동의를 누르면 그 항목을 체크한 채로 약관 동의로 돌아갑니다.
 * @name TermDetailPage
 */
export function TermDetailPage() {
  const navigate = useNavigate();
  const { termId } = useParams();
  const agree = useTermsAgreementStore((state) => state.agree);
  const term = findTermWithDetail(termId);

  if (!term) return <Navigate to="/terms" replace />;

  // 약관 동의에서 > 를 눌러 들어오므로, 기록에 있는 약관 동의로 돌아간다
  const backToTerms = () => navigate(-1);

  return (
    <main className="flex h-full flex-col bg-white">
      {/* 위쪽만 회색이고 본문은 흰색이라, 약관 동의와 달리 안전 영역을 상단 바 쪽에만 준다 */}
      <div className="bg-grey-50 pt-[env(safe-area-inset-top)]">
        <TopBar onBack={backToTerms} title={term.detail.title} />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {term.detail.url ? (
          <iframe src={term.detail.url} title={term.detail.title} className="size-full" />
        ) : (
          <TermBodyPlaceholder />
        )}
      </div>
      <BottomCta
        label="동의"
        onClick={() => {
          agree(term.id);
          backToTerms();
        }}
      />
    </main>
  );
}
