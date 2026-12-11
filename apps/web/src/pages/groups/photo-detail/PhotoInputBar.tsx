import { CommentIcon } from '@/shared/icons';

import { GLASS } from './glass';

interface PhotoInputBarProps {
  commentCount: number;
  onCaption: () => void;
  onComments: () => void;
}

/**
 * @description 사진 아래의 한마디 입력과 댓글 버튼
 *
 * @remarks 한마디(#111)와 댓글(#112)이 붙기 전까지 누르는 것만 부모에게 알립니다.
 */
export function PhotoInputBar({ commentCount, onCaption, onComments }: PhotoInputBarProps) {
  return (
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
  );
}
