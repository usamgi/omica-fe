import { useNavigate } from 'react-router';

import { CloverIcon } from '@/shared/icons';
import { BottomCta } from '@/shared/ui/bottom-cta';

/** 탈퇴 뒤 알려 줄 것. 시안 순서 그대로입니다. */
const WITHDRAWN_NOTICES = [
  '1주일 이내로 재로그인 시 계정 복구가 가능해요',
  '소셜 로그인 연결도 해제했어요',
] as const;

/**
 * @description 탈퇴 완료 화면 (PRF-04b)
 *
 * @remarks 계정이 지워졌으므로 뒤로 가기가 없습니다. "시작 화면으로"를 누르면 로그인 화면으로 갑니다.
 * @internal
 * @name WithdrawDonePage
 */
export function WithdrawDonePage() {
  const navigate = useNavigate();

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col items-center gap-8 overflow-y-auto px-4 pt-16">
        <CloverIcon className="size-16 shrink-0 text-salmon-600" />
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-heading-h1 text-grey-900">탈퇴 완료</h1>
          <p className="text-body-s-medium text-grey-500">그동안 오미카와 함께해 줘서 고마워요</p>
        </div>
        <ul className="w-full rounded-3xl border border-grey-100 bg-white py-1.5">
          {WITHDRAWN_NOTICES.map((notice) => (
            <li key={notice} className="flex h-11 items-center gap-2 px-4">
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-salmon-600" />
              <span className="text-body-s-medium text-grey-900">{notice}</span>
            </li>
          ))}
        </ul>
      </div>
      <BottomCta label="시작 화면으로" onClick={() => navigate('/login', { replace: true })} />
    </main>
  );
}
