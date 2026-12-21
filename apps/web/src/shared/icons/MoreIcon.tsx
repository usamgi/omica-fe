import type { IconProps } from './types';

/** 가로 점 세 개 더보기 아이콘입니다. 색은 글자색(`currentColor`)을 따릅니다. */
export default function MoreIcon({ className = 'size-6', title }: IconProps) {
  return (
    <svg
      className={className}
      fill="currentColor"
      viewBox="0 0 24 24"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <circle cx="6" cy="12" r="2" />
      <circle cx="12" cy="12" r="2" />
      <circle cx="18" cy="12" r="2" />
    </svg>
  );
}
