import { CommentIcon, PlusIcon } from '@/shared/icons';

import { MAX_MY_STICKERS } from './group-photo';

/** 이모티콘 줄의 최근 쓴 이모티콘. 최근 기록이 서버에 생기기 전까지 시안의 6개를 씁니다. */
const RECENT_EMOJIS = ['😍', '😂', '👍', '😮', '🥹', '🔥'];

/** 이모티콘 줄과 입력 줄이 함께 쓰는 어두운 유리 바탕 */
const GLASS = 'bg-grey-700 inset-ring inset-ring-grey-600 backdrop-blur-400';

interface PhotoReactionBarProps {
  /** 가려진 사진이면 '내 이모티콘' 개수를 숨깁니다. */
  isLocked: boolean;
  myStickerCount: number;
  commentCount: number;
  onEmoji: (emoji: string) => void;
  onMoreEmoji: () => void;
  onCaption: () => void;
  onComments: () => void;
}

/**
 * @description 사진 아래의 이모티콘 줄과 한마디·댓글 줄
 *
 * @remarks 이모티콘을 붙이는 동작(#108)과 한마디·댓글(#111, #112)이 붙기 전까지 누르는 것만 부모에게 알립니다.
 */
export function PhotoReactionBar({
  isLocked,
  myStickerCount,
  commentCount,
  onEmoji,
  onMoreEmoji,
  onCaption,
  onComments,
}: PhotoReactionBarProps) {
  return (
    <div className="flex flex-col gap-4 px-4">
      <div className="flex flex-col gap-1.5">
        {isLocked ? null : (
          <p className="text-right text-body-s-semibold text-grey-400">
            내 이모티콘 {myStickerCount} / {MAX_MY_STICKERS}
          </p>
        )}
        <div className={`flex h-15 items-center justify-between rounded-[1.875rem] p-2 ${GLASS}`}>
          {RECENT_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              aria-label={`${emoji} 붙이기`}
              onClick={() => onEmoji(emoji)}
              className="flex size-11 items-center justify-center text-[28px]"
            >
              {emoji}
            </button>
          ))}
          <button
            type="button"
            aria-label="이모티콘 더보기"
            onClick={onMoreEmoji}
            className="flex size-11 items-center justify-center rounded-full bg-grey-600 text-white"
          >
            <PlusIcon />
          </button>
        </div>
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCaption}
          className={`h-13 min-w-0 flex-1 rounded-[1.625rem] px-5 text-left text-body-l-semibold text-grey-400 ${GLASS}`}
        >
          사진에 한마디를 남겨보세요
        </button>
        <button
          type="button"
          aria-label={`댓글 ${commentCount}개`}
          onClick={onComments}
          className={`relative h-13 w-14 shrink-0 rounded-[1.625rem] text-white ${GLASS}`}
        >
          <CommentIcon className="absolute top-3.5 left-4 size-6" />
          <span
            aria-hidden
            className="absolute -top-1 left-9 flex h-5 min-w-5 items-center justify-center rounded-full bg-grey-900 px-1.5 text-caption-m-semibold outline-[1.5px] outline-white-opacity-800"
          >
            {commentCount}
          </span>
        </button>
      </div>
    </div>
  );
}
