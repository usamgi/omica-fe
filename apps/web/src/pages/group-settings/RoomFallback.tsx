import { GroupListFallback } from '@/pages/camera/share-step/GroupListFallback';
import { TopBar } from '@/shared/ui/top-bar';

interface RoomFallbackProps {
  title?: string;
  /** 처음 읽는 중이면 `true` */
  isPending: boolean;
  error: unknown;
  onRetry: () => void;
  onBack: () => void;
}

/**
 * @description 그룹 설정 화면들이 그룹을 읽는 동안이나 읽지 못했을 때 그리는 화면
 * @internal
 * @name RoomFallback
 */
export function RoomFallback({ title, isPending, error, onRetry, onBack }: RoomFallbackProps) {
  return (
    <main className="flex min-h-full flex-col gap-4 bg-grey-50 pt-[env(safe-area-inset-top)]">
      <TopBar onBack={onBack} {...(title ? { title } : {})} />
      <GroupListFallback isPending={isPending} error={error} onRetry={onRetry} />
    </main>
  );
}
