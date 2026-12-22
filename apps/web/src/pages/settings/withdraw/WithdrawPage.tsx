import { useState } from 'react';
import { useNavigate } from 'react-router';

import { useWithdraw } from '@/services/members/use-withdraw';
import { useEndSession } from '@/shared/auth/use-end-session';
import { CheckIcon } from '@/shared/icons';
import { AgreementRow } from '@/shared/ui/agreement-row';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { TopBar } from '@/shared/ui/top-bar';

/** 탈퇴하면 지워지는 것. 시안 순서 그대로입니다. */
const WITHDRAW_NOTICES = [
  '내 사진과 남긴 반응이 모두 지워져요',
  '친구들의 남긴 반응도 모두 지워져요',
  '친구 그룹에서도 내 사진이 사라져요',
  '탈퇴 후 7일간 다시 가입할 수 없어요',
] as const;

/**
 * @description 회원 탈퇴 화면 (PRF-04)
 *
 * @remarks
 * 설정의 "탈퇴하기"로 들어옵니다. "위 내용을 모두 확인했어요"를 체크해야 탈퇴하기 버튼이 눌립니다. 서버에서 탈퇴하면 이 기기의 로그인을 지우고 탈퇴 완료 화면으로 넘어갑니다. 실패하면 화면에 남고 토스트로 알립니다.
 * @internal
 * @name WithdrawPage
 */
export function WithdrawPage() {
  const navigate = useNavigate();
  const [isConfirmed, setIsConfirmed] = useState(false);
  const { mutate: requestWithdraw, isPending } = useWithdraw();
  const endSession = useEndSession();

  const goBack = () => navigate(-1);
  const withdraw = () =>
    requestWithdraw(undefined, {
      onSuccess: () => {
        // 탈퇴한 뒤 뒤로 가기로 탈퇴 화면에 돌아오지 않도록 기록을 바꿔 넘어간다
        navigate('/withdrawn', { replace: true });
        endSession();
      },
    });

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <TopBar onBack={goBack} title="회원 탈퇴" />
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-2">
        <h2 className="py-2 text-heading-h1 whitespace-pre-line text-grey-900">
          {'탈퇴하면 내 사진 기록이\n모두 지워져요'}
        </h2>
        <ul className="rounded-3xl border border-grey-100 bg-white py-1.5">
          {WITHDRAW_NOTICES.map((notice) => (
            <li key={notice} className="flex h-11 items-center gap-3 pr-4 pl-5">
              <CheckIcon
                className={`size-5 shrink-0 ${isConfirmed ? 'text-salmon-600' : 'text-grey-400'}`}
              />
              <span className="text-body-s-medium text-grey-900">{notice}</span>
            </li>
          ))}
        </ul>
        <AgreementRow
          label="위 내용을 모두 확인했어요"
          checked={isConfirmed}
          onChange={() => setIsConfirmed((checked) => !checked)}
        />
      </div>
      <BottomCta
        label="탈퇴하기"
        disabled={!isConfirmed || isPending}
        onClick={withdraw}
        secondaryAction={{ label: '더 써 볼게요', onClick: goBack }}
      />
    </main>
  );
}
