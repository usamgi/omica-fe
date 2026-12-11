import { Button } from '@/shared/ui/button';

/** 홈 보드를 기다리는 동안의 화면 */
export function HomeLoading() {
  return <main aria-busy className="h-full bg-grey-50" />;
}

interface HomeErrorProps {
  /** `getErrorMessage`로 고른 문구 */
  message: string;
  /** 다시 해 볼 만한 실패일 때만 넘깁니다. 없으면 버튼을 그리지 않습니다. */
  onRetry?: () => void;
}

/** 홈 보드를 처음 읽다 실패했을 때의 화면. 보던 보드가 있으면 쓰지 않습니다. */
export function HomeError({ message, onRetry }: HomeErrorProps) {
  return (
    <main className="flex h-full flex-col items-center justify-center gap-6 bg-grey-50 px-4">
      <div role="alert" className="flex flex-col items-center gap-2 text-center">
        <p className="text-body-l-semibold text-grey-900">홈을 불러오지 못했어요</p>
        <p className="text-body-s-medium text-grey-500">{message}</p>
      </div>
      {onRetry ? (
        <Button variant="outline" onClick={onRetry}>
          다시 시도
        </Button>
      ) : null}
    </main>
  );
}
