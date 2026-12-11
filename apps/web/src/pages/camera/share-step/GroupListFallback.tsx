import { getErrorMessage, isRetryableError } from '@/shared/api/error-message';
import { Button } from '@/shared/ui/button';

interface GroupListFallbackProps {
  /** 그룹 목록을 처음 읽는 중이면 `true` */
  isPending: boolean;
  /** 읽기에 실패한 에러. 문구와 다시 시도 버튼을 여기서 고릅니다. */
  error: unknown;
  onRetry: () => void;
}

/**
 * @description 그룹 목록 자리에 그리는 읽는 중과 실패 안내
 *
 * @remarks
 * 다시 해 볼 만한 실패일 때만 다시 시도 버튼을 그립니다.
 * @internal
 * @name GroupListFallback
 */
export function GroupListFallback({ isPending, error, onRetry }: GroupListFallbackProps) {
  if (isPending) {
    return (
      <p aria-busy className="py-6 text-center text-body-s-medium text-grey-500">
        그룹을 불러오는 중이에요
      </p>
    );
  }

  return (
    <div role="alert" className="flex flex-col items-center gap-4 px-4 py-6 text-center">
      <div className="flex flex-col gap-1">
        <p className="text-body-l-semibold text-grey-900">그룹을 불러오지 못했어요</p>
        <p className="text-body-s-medium text-grey-500">{getErrorMessage(error)}</p>
      </div>
      {isRetryableError(error) ? (
        <Button variant="outline" onClick={onRetry}>
          다시 시도
        </Button>
      ) : null}
    </div>
  );
}
