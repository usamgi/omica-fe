import { Navigate, useNavigate, useParams } from 'react-router';

import { BottomCta } from '@/shared/ui/bottom-cta';
import { TopBar } from '@/shared/ui/top-bar';

import { TermBody } from './TermBody';
import { findTermWithDetail } from './terms';
import { useTermsAgreementStore } from './terms-store';

/**
 * @description 약관 항목의 > 를 누르면 여는 약관 본문 화면
 *
 * @remarks
 * 본문은 노션에서 옮겨 온 약관을 그리고, 길면 본문만 스크롤됩니다. 노션 공개 페이지는 다른 사이트의 iframe에 띄울 수 없어서(X-Frame-Options) 앱 안에 텍스트로 둡니다. 동의를 누르면 그 항목을 체크한 채로 약관 동의로 돌아갑니다.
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
        <TermBody sections={term.detail.body} />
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
