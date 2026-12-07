import type { IconProps } from './types';

export default function BellBadgeIcon({ className = 'size-6', title }: IconProps) {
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
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
        d="M5.5 16V11C5.5 9.409 6.132 7.883 7.257 6.757C8.383 5.632 9.909 5 11.5 5C13.091 5 14.617 5.632 15.743 6.757C16.868 7.883 17.5 9.409 17.5 11V16L19 18H4L5.5 16Z"
      />
      <path
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
        d="M9 21L14 21"
      />
      <path
        className="fill-salmon-600"
        d="M19 9C21.209 9 23 7.209 23 5C23 2.791 21.209 1 19 1C16.791 1 15 2.791 15 5C15 7.209 16.791 9 19 9Z"
      />
    </svg>
  );
}
