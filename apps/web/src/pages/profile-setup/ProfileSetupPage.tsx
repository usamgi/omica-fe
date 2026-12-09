import { useNavigate } from 'react-router';

import { BottomCta } from '@/shared/ui/bottom-cta';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

/** 가입을 마친 뒤 갈 화면과 닉네임 저장 API가 아직 없어서 띄우는 안내입니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';

/**
 * @description 약관 동의 다음에, 서비스에서 쓸 닉네임을 정하는 화면
 *
 * @remarks 닉네임 입력칸은 공통 `TextField`가 들어오면(#51) 제목 아래에 붙입니다. 그 전까지 `다음` 버튼은 비활성입니다.
 * @name ProfileSetupPage
 */
export function ProfileSetupPage() {
  const navigate = useNavigate();
  const showToast = useToast();

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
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
            빈칸 포함 8자까지 쓸 수 있어요
          </p>
        </div>
      </div>
      <BottomCta
        label="다음"
        disabled
        onClick={() => showToast(NOT_READY_MESSAGE, { hasCheck: false })}
      />
    </main>
  );
}
