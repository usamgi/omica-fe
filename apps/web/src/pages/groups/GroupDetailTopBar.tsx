import { useAppBack } from '@/shared/app-back/use-app-back';
import {
  ChevronLeftIcon,
  SettingsIcon,
  ShareIcon,
  StarIcon,
  StarOutlineIcon,
} from '@/shared/icons';

interface GroupDetailTopBarProps {
  name: string;
  isFavorite: boolean;
  /** 제목 옆 별을 누르면 즐겨찾기를 켜거나 끕니다. */
  onToggleFavorite: () => void;
  onBack: () => void;
  onShare: () => void;
  onSettings: () => void;
}

/**
 * @description 그룹 상세 상단 막대. 제목 옆 즐겨찾기 별(누르면 켜고 끔, 꺼지면 빈 별)과 오른쪽 공유, 설정 묶음이 있습니다.
 *
 * @remarks 그룹 상세에서만 쓰는 모양이라 공통 `TopBar`를 넓히지 않고 따로 둡니다.
 * @name GroupDetailTopBar
 */
export function GroupDetailTopBar({
  name,
  isFavorite,
  onToggleFavorite,
  onBack,
  onShare,
  onSettings,
}: GroupDetailTopBarProps) {
  useAppBack(onBack);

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
        <button
          type="button"
          aria-label="즐겨찾기"
          aria-pressed={isFavorite}
          onClick={onToggleFavorite}
          className="shrink-0"
        >
          {isFavorite ? (
            <StarIcon className="size-6 text-orange-500" />
          ) : (
            <StarOutlineIcon className="size-6 text-grey-400" />
          )}
        </button>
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
