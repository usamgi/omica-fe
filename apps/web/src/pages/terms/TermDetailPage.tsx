import { Navigate, useNavigate, useParams } from 'react-router';

import { BottomCta } from '@/shared/ui/bottom-cta';
import { TopBar } from '@/shared/ui/top-bar';

import { findTermWithDetail } from './terms';
import { TermBodyPlaceholder } from './TermBodyPlaceholder';
import { useTermsAgreementStore } from './terms-store';

interface TermDetailPageProps {
  /**
   * 가입 중 약관 동의에서 열면 `true`. 아래에 동의 버튼이 생깁니다. 설정에서 읽기만 할 때는 `false`로 넘깁니다.
   * @default true
   */
  canAgree?: boolean;
}

/**
 * @description 약관 본문 화면
 *
 * @remarks
 * 본문은 약관 웹 페이지를 iframe으로 띄웁니다. 주소가 정해지기 전에는 자리 표시를 보여 줍니다.
 * 가입 중 약관 동의의 > 로 열면 동의 버튼이 있고, 누르면 그 항목을 체크한 채로 약관 동의로 돌아갑니다. 설정의 이용약관·개인정보처리방침으로 열면 동의 버튼 없이 읽기만 합니다.
 * @name TermDetailPage
 */
export function TermDetailPage({ canAgree = true }: TermDetailPageProps) {
  const navigate = useNavigate();
  const { termId } = useParams();
  const agree = useTermsAgreementStore((state) => state.agree);
  const term = findTermWithDetail(termId);

  if (!term) return <Navigate to={canAgree ? '/terms' : '/settings'} replace />;

  // 약관 동의나 설정에서 눌러 들어오므로, 기록에 있는 그 화면으로 돌아간다
  const goBack = () => navigate(-1);

  return (
    <main className="flex h-full flex-col bg-white">
      {/* 위쪽만 회색이고 본문은 흰색이라, 약관 동의와 달리 안전 영역을 상단 바 쪽에만 준다 */}
      <div className="bg-grey-50 pt-[env(safe-area-inset-top)]">
        <TopBar onBack={goBack} title={term.detail.title} />
      </div>
      <div
        className={`min-h-0 flex-1 overflow-y-auto ${canAgree ? '' : 'pb-[env(safe-area-inset-bottom)]'}`}
      >
        {term.detail.url ? (
          <iframe src={term.detail.url} title={term.detail.title} className="size-full" />
        ) : (
          <TermBodyPlaceholder />
        )}
      </div>
      {canAgree ? (
        <BottomCta
          label="동의"
          onClick={() => {
            agree(term.id);
            goBack();
          }}
        />
      ) : null}
    </main>
  );
}
