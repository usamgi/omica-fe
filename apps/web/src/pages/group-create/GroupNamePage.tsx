import { useNavigate } from 'react-router';

import { limitCharacters } from '@/shared/lib/text-length';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { PageTitle } from '@/shared/ui/page-title';
import { TextField } from '@/shared/ui/text-field';
import { TopBar } from '@/shared/ui/top-bar';

import { useGroupCreateStore } from './group-create-store';

/** 그룹 이름 최대 글자 수. 빈칸도 한 글자로 셉니다. */
const MAX_GROUP_NAME_LENGTH = 8;

/**
 * @description 그룹 만들기의 첫 화면. 그룹 이름을 정합니다.
 *
 * @remarks 이름은 store에 두어 이모지 화면에서 돌아와도 남아 있습니다. 빈칸만 넣으면 `다음`을 누를 수 없습니다.
 * @name GroupNamePage
 */
export function GroupNamePage() {
  const navigate = useNavigate();
  const name = useGroupCreateStore((state) => state.name);
  const setName = useGroupCreateStore((state) => state.setName);

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col gap-44 overflow-y-auto">
        <div className="flex flex-col gap-2">
          <TopBar onBack={() => navigate(-1)} />
          <PageTitle
            title="그룹 이름을 설정해주세요"
            description={
              <>
                친구들을 초대하고 함께 미션을 시작해요
                <br />
                빈칸 포함 {MAX_GROUP_NAME_LENGTH}자까지 쓸 수 있어요
              </>
            }
          />
        </div>
        <div className="px-4">
          <TextField
            aria-label="그룹 이름"
            placeholder="그룹 이름을 입력해주세요"
            value={name}
            onChange={(next) => setName(limitCharacters(next, MAX_GROUP_NAME_LENGTH))}
          />
        </div>
      </div>
      <BottomCta
        label="다음"
        disabled={name.trim() === ''}
        onClick={() => navigate('/groups/new/emoji')}
      />
    </main>
  );
}
