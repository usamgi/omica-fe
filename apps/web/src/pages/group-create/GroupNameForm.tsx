import { lengthLimitHint, MAX_GROUP_NAME_LENGTH } from '@/shared/lib/input-limits';
import { limitCharacters } from '@/shared/lib/text-length';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { PageTitle } from '@/shared/ui/page-title';
import { TextField } from '@/shared/ui/text-field';
import { TopBar } from '@/shared/ui/top-bar';

interface GroupNameFormProps {
  name: string;
  onChange: (name: string) => void;
  /** 하단 버튼 문구. 만들 때는 `다음`, 고칠 때는 `완료`입니다. */
  submitLabel: string;
  onSubmit: () => void;
  onBack: () => void;
}

/**
 * @description 그룹 이름을 입력받는 화면 틀. 그룹 만들기와 그룹 이름 수정이 함께 씁니다.
 *
 * @remarks 빈칸만 넣으면 하단 버튼을 누를 수 없습니다.
 * @internal
 */
export function GroupNameForm({
  name,
  onChange,
  submitLabel,
  onSubmit,
  onBack,
}: GroupNameFormProps) {
  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col gap-44 overflow-y-auto">
        <div className="flex flex-col gap-2">
          <TopBar onBack={onBack} />
          <PageTitle
            title="그룹 이름을 설정해주세요"
            description={
              <>
                친구들을 초대하고 함께 미션을 시작해요
                <br />
                {lengthLimitHint(MAX_GROUP_NAME_LENGTH)}
              </>
            }
          />
        </div>
        <div className="px-4">
          <TextField
            aria-label="그룹 이름"
            placeholder="그룹 이름을 입력해주세요"
            value={name}
            onChange={(next) => onChange(limitCharacters(next, MAX_GROUP_NAME_LENGTH))}
          />
        </div>
      </div>
      <BottomCta label={submitLabel} disabled={name.trim() === ''} onClick={onSubmit} />
    </main>
  );
}
