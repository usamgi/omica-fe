import { Button } from '@/shared/ui/button';

const NOTICES = {
  denied: {
    title: '카메라 권한이 필요해요',
    description: '설정에서 카메라 접근을 허용한 뒤 다시 시도해 주세요',
  },
  unavailable: {
    title: '카메라를 열 수 없어요',
    description: '다른 앱이 카메라를 쓰고 있지 않은지 확인해 주세요',
  },
} as const;

interface CameraNoticeProps {
  status: keyof typeof NOTICES;
  onRetry: () => void;
}

/** 카메라를 켜지 못했을 때 뷰파인더 안에 띄우는 안내와 다시 시도입니다. */
export function CameraNotice({ status, onRetry }: CameraNoticeProps) {
  const { title, description } = NOTICES[status];

  return (
    <div
      role="alert"
      className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-8 text-center"
    >
      <div className="flex flex-col gap-2">
        <p className="text-body-l-semibold text-white">{title}</p>
        <p className="text-body-s-medium text-grey-400">{description}</p>
      </div>
      <Button onClick={onRetry}>다시 시도</Button>
    </div>
  );
}
