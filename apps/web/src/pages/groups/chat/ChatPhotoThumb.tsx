import { LockedPhotoCover } from '@/shared/ui/locked-photo-cover';

import type { ChatLock, ChatPhoto } from './chat-message';

/** `m`은 그룹에 올린 사진, `s`는 댓글과 이모지가 가리키는 사진입니다. `coverClip`은 흐린 사진이 있으면 iOS가 `overflow-hidden`의 둥근 모서리를 자르지 못해 카드와 같은 모양으로 직접 자릅니다. */
const SIZES = {
  m: {
    card: 'h-40 w-30 rounded-[1.2rem]',
    coverClip: '[clip-path:inset(0_round_1.2rem)]',
    chip: 'bottom-2.5 left-2.5 px-2 py-1',
    window: { maskPosition: '34px 46px', maskSize: '51px 49.5px' },
  },
  s: {
    card: 'h-26.75 w-20 rounded-xl',
    coverClip: '[clip-path:inset(0_round_var(--radius-xl))]',
    chip: 'bottom-1.5 left-1.5 px-1.75 py-0.5',
    window: { maskPosition: '24px 35px', maskSize: '31px 30px' },
  },
} as const;

const LOCK_LABELS = {
  today: '의 가려진 사진, 촬영하기',
  past: '의 가려진 사진',
  beforeJoined: '의 볼 수 없는 사진',
} as const;

interface ChatPhotoThumbProps {
  photo: ChatPhoto;
  size: keyof typeof SIZES;
  lock: ChatLock | null;
  onClick: () => void;
}

/**
 * @description 대화에 올라온 사진. 잠겼으면 흐리게 덮고 클로버 창으로만 살짝 보입니다.
 *
 * @remarks 그룹에 들어오기 전 사진은 서버가 주소를 주지 않아 빈 칸으로 그리고 누를 수 없습니다.
 */
export function ChatPhotoThumb({ photo, size, lock, onClick }: ChatPhotoThumbProps) {
  const { card, coverClip, chip, window } = SIZES[size];

  return (
    <button
      type="button"
      disabled={!photo.url}
      aria-label={`${photo.ownerName}${lock ? LOCK_LABELS[lock] : '의 사진 보기'}`}
      onClick={onClick}
      className={`relative block shrink-0 overflow-hidden bg-grey-200 shadow-400 ${card}`}
    >
      {!photo.url ? null : lock ? (
        <span className={`absolute inset-0 ${coverClip}`}>
          <LockedPhotoCover src={photo.url} window={window} />
        </span>
      ) : (
        <img src={photo.url} alt="" draggable={false} className="size-full object-cover" />
      )}
      <span
        className={`absolute max-w-[calc(100%-0.75rem)] truncate rounded-full bg-grey-opacity-400 text-caption-m-semibold text-white backdrop-blur-300 ${chip}`}
      >
        {photo.ownerName}
      </span>
    </button>
  );
}
