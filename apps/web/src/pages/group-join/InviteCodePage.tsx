import { useState } from 'react';
import { useNavigate } from 'react-router';

import { BottomCta } from '@/shared/ui/bottom-cta';
import { PageTitle } from '@/shared/ui/page-title';
import { TextField } from '@/shared/ui/text-field';
import { TopBar } from '@/shared/ui/top-bar';

/**
 * @description 초대받은 링크나 코드를 직접 넣는 화면
 *
 * @remarks 초대 확인 API가 없어서 무엇을 넣든 `다음`을 누르면 그룹 참여 확인 화면으로 갑니다.
 * @name InviteCodePage
 */
export function InviteCodePage() {
  const navigate = useNavigate();
  const [inviteCode, setInviteCode] = useState('');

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
      <BottomCta
        label="다음"
        disabled={inviteCode.trim() === ''}
        onClick={() => navigate('/groups/join/confirm')}
      />
    </main>
  );
}
