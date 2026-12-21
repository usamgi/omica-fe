import type { IconProps } from './types';

/** 돋보기 검색 아이콘입니다. 색은 글자색(`currentColor`)을 따릅니다. */
export default function SearchIcon({ className = 'size-6', title }: IconProps) {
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
        strokeWidth="1.75"
        stroke="currentColor"
        d="M17.5 11C17.5 14.5899 14.5899 17.5 11 17.5C7.41015 17.5 4.5 14.5899 4.5 11C4.5 7.41015 7.41015 4.5 11 4.5C14.5899 4.5 17.5 7.41015 17.5 11Z"
      />
      <path strokeWidth="1.75" strokeLinecap="round" stroke="currentColor" d="M16 16L20 20" />
    </svg>
  );
}
