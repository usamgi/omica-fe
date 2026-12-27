import { LockIcon } from '@/shared/icons';

/** 오늘 사진을 안 올렸을 때 대화 위에 늘 떠 있는 안내. 높이 74px은 `LOCK_BANNER_HEIGHT`와 같습니다. */
export function ChatLockBanner({ onShoot }: { onShoot: () => void }) {
  return (
    <div className="sticky top-0 z-20 h-18.5 shrink-0 px-4 pt-2">
      <div className="flex h-16.5 items-center gap-3 rounded-full bg-white pr-3.5 pl-4 shadow-100">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-grey-50 text-grey-400">
          <LockIcon />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="truncate text-body-s-semibold text-grey-900">사진을 올리면 대화가 보여요</p>
          <p className="truncate text-caption-m-medium text-grey-400">
            오늘 사진에 남긴 말은 촬영 후 열려요
          </p>
        </div>
        <button
          type="button"
          onClick={onShoot}
          className="h-9 shrink-0 rounded-full bg-salmon-600 px-3.5 text-body-s-semibold text-white"
        >
          촬영하기
        </button>
      </div>
    </div>
  );
}
