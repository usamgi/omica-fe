import { getErrorMessage, isRetryableError } from '@/shared/api/error-message';
import { Button } from '@/shared/ui/button';

interface PhotoCalendarErrorProps {
  /** 사진 달력을 읽지 못한 에러. 문구와 다시 시도 버튼을 여기서 고릅니다. */
  error: unknown;
  onRetry: () => void;
}

/** 사진 달력 아래에 그리는 읽기 실패 안내입니다. 다시 해 볼 만한 실패일 때만 다시 시도 버튼을 그립니다. */
export function PhotoCalendarError({ error, onRetry }: PhotoCalendarErrorProps) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 py-2 text-center">
      <div className="flex flex-col gap-1">
        <p className="text-body-l-semibold text-grey-900">사진을 불러오지 못했어요</p>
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
