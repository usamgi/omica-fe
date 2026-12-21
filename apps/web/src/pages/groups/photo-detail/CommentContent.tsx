import { Avatar } from '@/shared/ui/avatar';

import type { PhotoComment } from './group-photo';

/** 댓글 줄과 메뉴를 열 때 떠오르는 카드가 함께 쓰는 프로필, 이름, 시각, 글 (ROM-04d, 04n2) */
export function CommentContent({ comment }: { comment: PhotoComment }) {
  const { author, text, timeText } = comment;
  return (
    <>
      <Avatar
        name={author.name}
        src={author.avatarUrl}
        className="relative size-9 text-body-s-semibold"
      />
      <div className="relative min-w-0 flex-1">
        <p className="flex items-center gap-1.5">
          <span className="text-body-l-semibold text-white">{author.name}</span>
          <span className="text-body-s-medium text-grey-400">{timeText}</span>
        </p>
        <p className="text-body-l-semibold break-words text-grey-100">{text}</p>
      </div>
    </>
  );
}
