import { useNavigate } from 'react-router';

import { MAX_NICKNAME_LENGTH } from '@/pages/profile/nickname/nickname-rules';
import { limitCharacters } from '@/shared/lib/text-length';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { PageTitle } from '@/shared/ui/page-title';
import { TextField } from '@/shared/ui/text-field';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { useGroupCreateStore } from './group-create-store';

/** 멤버 초대 화면과 그룹 만들기 API가 아직 없어서 띄우는 안내입니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';

/**
 * @description 그룹 만들기의 셋째 화면. 이 그룹에서만 쓸 닉네임을 정합니다.
 *
 * @remarks 닉네임은 프로필 닉네임과 같은 규칙(빈칸 포함 8자)을 따릅니다. 빈칸만 넣으면 `다음`을 누를 수 없습니다.
 * @name GroupNicknamePage
 */
export function GroupNicknamePage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const nickname = useGroupCreateStore((state) => state.nickname);
  const setNickname = useGroupCreateStore((state) => state.setNickname);

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col gap-44 overflow-y-auto">
        <div className="flex flex-col gap-2">
          <TopBar onBack={() => navigate(-1)} />
          <PageTitle
            title="닉네임을 설정해주세요"
            description={
              <>
                이 그룹에서만 사용하는 닉네임이에요
                <br />
                빈칸 포함 {MAX_NICKNAME_LENGTH}자까지 쓸 수 있어요
              </>
            }
          />
        </div>
        <div className="px-4">
          <TextField
            aria-label="닉네임"
            placeholder="닉네임을 입력해주세요"
            value={nickname}
            onChange={(next) => setNickname(limitCharacters(next, MAX_NICKNAME_LENGTH))}
          />
        </div>
      </div>
      <BottomCta
        label="다음"
        disabled={nickname.trim() === ''}
        onClick={() => showToast(NOT_READY_MESSAGE, { hasCheck: false })}
      />
    </main>
  );
}
