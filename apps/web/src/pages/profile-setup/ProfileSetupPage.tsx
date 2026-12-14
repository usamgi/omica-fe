import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';

import { FROM_INVITE_LINK_STATE } from '@/pages/group-join/invite-code';
import { pendingInvite } from '@/pages/group-join/pending-invite';
import { HOME_AFTER_SIGNUP_STATE } from '@/pages/home/after-signup';
import { hasAgreedRequired, toMemberTerms } from '@/pages/terms/terms';
import { useTermsAgreementStore } from '@/pages/terms/terms-store';
import { useCreateMember } from '@/services/members/use-create-member';
import { lengthLimitHint, MAX_NICKNAME_LENGTH } from '@/shared/lib/input-limits';
import { limitCharacters } from '@/shared/lib/text-length';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { TextField } from '@/shared/ui/text-field';
import { TopBar } from '@/shared/ui/top-bar';

/** 가입할 때 보내는 앱 언어. 언어 선택이 생기기 전까지 한국어로 둡니다. */
const SIGNUP_LANGUAGE = 'ko';

/**
 * @description 약관 동의 다음에, 서비스에서 쓸 닉네임을 정하는 화면
 *
 * @remarks 닉네임은 프로필의 닉네임 수정과 같은 규칙(빈칸 포함 8자)을 따릅니다. 빈칸만 넣으면 `다음`을 누를 수 없습니다. `다음`을 누르면 닉네임과 약관 화면에서 고른 동의를 함께 보내 가입을 마치고, 홈으로 가서 방 추가 시트를 띄웁니다. 이미 가입한 계정(409)이면 시트 없이 홈으로 갑니다. 가입이 끝났으므로 뒤로 가기로 이 화면에 돌아오지 않게 기록을 바꿔 끼웁니다. 새로고침 등으로 약관 동의가 사라졌으면 약관부터 다시 받습니다.
 * @name ProfileSetupPage
 */
export function ProfileSetupPage() {
  const navigate = useNavigate();
  const createMember = useCreateMember();
  const agreed = useTermsAgreementStore((state) => state.agreed);
  const [nickname, setNickname] = useState('');

  if (!hasAgreedRequired(agreed)) return <Navigate to="/terms" replace />;

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col gap-35.5 overflow-y-auto">
        <div className="flex flex-col gap-2">
          <TopBar onBack={() => navigate('/terms', { replace: true })} />
          <div className="flex flex-col gap-4 px-4 py-2">
            <h1 className="text-heading-h1 text-grey-900">
              환영해요
              <br />
              어떻게 불러드릴까요?
            </h1>
            <p className="text-body-l-semibold text-grey-500">
              닉네임은 나중에도 변경할 수 있어요
              <br />
              {lengthLimitHint(MAX_NICKNAME_LENGTH)}
            </p>
          </div>
        </div>
        <div className="px-4">
          <TextField
            aria-label="닉네임"
            placeholder="닉네임을 입력해 주세요"
            value={nickname}
            onChange={(next) => setNickname(limitCharacters(next, MAX_NICKNAME_LENGTH))}
          />
        </div>
      </div>
      <BottomCta
        label="다음"
        disabled={nickname.trim() === '' || createMember.isPending}
        onClick={() =>
          createMember.mutate(
            { nickname, language: SIGNUP_LANGUAGE, terms: toMemberTerms(agreed) },
            {
              onSuccess: (result) => {
                // 초대 링크로 들어와 가입했으면 그룹 만들기 시트 대신 그 그룹 참여 확인으로 간다
                const invitePath = pendingInvite.takeConfirmPath();
                if (invitePath) {
                  void navigate(invitePath, { replace: true, state: FROM_INVITE_LINK_STATE });
                  return;
                }
                void navigate('/home', {
                  replace: true,
                  state: result === 'created' ? HOME_AFTER_SIGNUP_STATE : null,
                });
              },
            },
          )
        }
      />
    </main>
  );
}
