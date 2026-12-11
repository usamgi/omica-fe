import { ChevronLeftIcon, SettingsIcon, ShareIcon, StarIcon } from '@/shared/icons';

interface GroupDetailTopBarProps {
  name: string;
  isFavorite: boolean;
  onBack: () => void;
  onShare: () => void;
  onSettings: () => void;
}

/**
 * @description 그룹 상세 상단 막대. 제목 옆 즐겨찾기 별과 오른쪽 공유, 설정 묶음이 있습니다.
 *
 * @remarks 그룹 상세에서만 쓰는 모양이라 공통 `TopBar`를 넓히지 않고 따로 둡니다.
 * @name GroupDetailTopBar
 */
export function GroupDetailTopBar({
  name,
  isFavorite,
  onBack,
  onShare,
  onSettings,
}: GroupDetailTopBarProps) {
  return (
    <header className="relative flex h-14 items-center justify-between px-4 py-2">
      <button
        type="button"
        aria-label="뒤로 가기"
        onClick={onBack}
        className="flex size-10 items-center justify-center rounded-full bg-white text-grey-1000"
      >
        <ChevronLeftIcon />
      </button>
      <h1 className="absolute left-1/2 flex max-w-[calc(100%-15rem)] -translate-x-1/2 items-center gap-1">
        <span className="truncate text-title-nav text-grey-900">{name}</span>
        {isFavorite ? (
          <StarIcon title="즐겨찾기" className="size-6 shrink-0 text-orange-500" />
        ) : null}
      </h1>
      <div className="flex h-10 items-center gap-4 rounded-full bg-white px-4 text-grey-1000">
        <button type="button" aria-label="공유하기" onClick={onShare}>
          <ShareIcon />
        </button>
        <button type="button" aria-label="그룹 설정" onClick={onSettings}>
          <SettingsIcon />
        </button>
      </div>
    </header>
  );
}
