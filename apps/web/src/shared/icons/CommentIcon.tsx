import type { IconProps } from './types';

/** 점 세 개가 든 말풍선 댓글 아이콘입니다. 색은 글자색(`currentColor`)을 따릅니다. */
export default function CommentIcon({ className = 'size-6', title }: IconProps) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path
        strokeWidth="1.32"
        strokeLinejoin="round"
        stroke="currentColor"
        d="M12 3C6.36 3 1.8 7.05818 1.8 12.0327C1.8 14.8473 3.24 17.3345 5.52 18.9709L4.8 22.6364L8.76 20.4109C9.78 20.6727 10.86 20.8036 12 20.8036C17.64 20.8036 22.2 16.7455 22.2 12.0327C22.2 7.32 17.64 3 12 3Z"
      />
      <ellipse cx="8.1" cy="11.38" rx="1.08" ry="1.18" fill="currentColor" />
      <ellipse cx="12" cy="11.38" rx="1.08" ry="1.18" fill="currentColor" />
      <ellipse cx="15.9" cy="11.38" rx="1.08" ry="1.18" fill="currentColor" />
    </svg>
  );
}
