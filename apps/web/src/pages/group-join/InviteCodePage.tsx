import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { inviteQueries } from '@/services/invites/queries';
import { getErrorMessage } from '@/shared/api/error-message';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { PageTitle } from '@/shared/ui/page-title';
import { TextField } from '@/shared/ui/text-field';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import {
  getInviteBlock,
  INVITE_BLOCK_MESSAGES,
  joinStepPath,
  parseInviteCode,
} from './invite-code';

/**
 * @description 초대받은 링크나 코드를 직접 넣는 화면
 *
 * @remarks `다음`을 누르면 입력에서 코드를 꺼내 초대를 읽습니다. 들어갈 수 있으면 그룹 참여 확인으로 가고, 쓸 수 없는 코드·이미 참여·정원 초과면 이 화면에 남아 알립니다.
 * @name InviteCodePage
 */
export function InviteCodePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const showToast = useToast();
  const [inviteCode, setInviteCode] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const code = parseInviteCode(inviteCode);

  const checkInvite = () => {
    setIsChecking(true);
    queryClient
      .fetchQuery(inviteQueries.detail(code))
      .then((invite) => {
        const block = getInviteBlock(invite);
        if (block) showToast(INVITE_BLOCK_MESSAGES[block], { hasCheck: false });
        else void navigate(joinStepPath('confirm', code));
      })
      .catch((error: unknown) => showToast(getErrorMessage(error), { hasCheck: false }))
      .finally(() => setIsChecking(false));
  };

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col gap-51.5 overflow-y-auto">
        <div className="flex flex-col gap-2">
          <TopBar onBack={() => navigate(-1)} />
          <PageTitle
            title={
              <>
                초대받은 링크 또는 코드를
                <br />
                입력해주세요
              </>
            }
          />
        </div>
        <div className="px-4">
          <TextField
            aria-label="초대 링크 또는 코드"
            placeholder="초대 링크 또는 코드를 입력해주세요"
            value={inviteCode}
            onChange={setInviteCode}
          />
        </div>
      </div>
      <BottomCta label="다음" disabled={code === '' || isChecking} onClick={checkInvite} />
    </main>
  );
}
