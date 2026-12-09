import { useNavigate } from 'react-router';

import { BottomCta } from '@/pages/terms/BottomCta';
import { PageTitle } from '@/shared/ui/page-title';
import { TopBar } from '@/shared/ui/top-bar';

/**
 * @description 그룹 만들기의 첫 화면. 그룹 이름을 정합니다.
 *
 * @remarks 이름 입력칸은 공통 `TextField`가 들어오면(#51) 제목 아래에 붙입니다. 그 전까지 `다음` 버튼은 비활성입니다.
 * @name GroupNamePage
 */
export function GroupNamePage() {
  const navigate = useNavigate();

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
        <TopBar onBack={() => navigate(-1)} />
        <PageTitle
          title="그룹 이름을 설정해주세요"
          description={
            <>
              친구들을 초대하고 함께 미션을 시작해요
              <br />
              빈칸 포함 8자까지 쓸 수 있어요
            </>
          }
        />
      </div>
      <BottomCta label="다음" disabled onClick={() => navigate('/groups/new/emoji')} />
    </main>
  );
}
