import { lengthLimitHint, MAX_NICKNAME_LENGTH } from '@/shared/lib/input-limits';
import { limitCharacters } from '@/shared/lib/text-length';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { PageTitle } from '@/shared/ui/page-title';
import { TextField } from '@/shared/ui/text-field';
import { TopBar } from '@/shared/ui/top-bar';

interface GroupNicknameFormProps {
  nickname: string;
  onChange: (nickname: string) => void;
  /** 하단 버튼 문구. 만들 때는 `다음`, 고칠 때는 `완료`입니다. */
  submitLabel: string;
  /** 저장 중이면 하단 버튼을 꺼서 두 번 보내지 않게 합니다. */
  isSubmitting?: boolean;
  onSubmit: () => void;
  onBack: () => void;
}

/**
 * @description 이 그룹에서 쓸 닉네임을 입력받는 화면 틀. 그룹 만들기와 내 닉네임 수정이 함께 씁니다.
 *
 * @remarks 닉네임은 프로필 닉네임과 같은 규칙(빈칸 포함 8자)을 따릅니다. 빈칸만 넣으면 하단 버튼을 누를 수 없습니다.
 * @internal
 */
export function GroupNicknameForm({
  nickname,
  onChange,
  submitLabel,
  isSubmitting = false,
  onSubmit,
  onBack,
}: GroupNicknameFormProps) {
  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col gap-44 overflow-y-auto">
        <div className="flex flex-col gap-2">
          <TopBar onBack={onBack} />
          <PageTitle
            title="닉네임을 정해 주세요"
            description={
              <>
                이 그룹에서만 사용하는 닉네임이에요
                <br />
                {lengthLimitHint(MAX_NICKNAME_LENGTH)}
              </>
            }
          />
        </div>
        <div className="px-4">
          <TextField
            aria-label="닉네임"
            placeholder="닉네임을 입력해주세요"
            value={nickname}
            onChange={(next) => onChange(limitCharacters(next, MAX_NICKNAME_LENGTH))}
          />
        </div>
      </div>
      <BottomCta
        label={submitLabel}
        disabled={nickname.trim() === '' || isSubmitting}
        onClick={onSubmit}
      />
    </main>
  );
}
