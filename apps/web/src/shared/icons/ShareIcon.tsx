import type { IconProps } from './types';

export default function ShareIcon({ className = 'size-6', title }: IconProps) {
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
        d="M12 15V4M16.5 8.5L12 4L7.5 8.5M5 14V18.5C5 18.898 5.158 19.279 5.439 19.561C5.721 19.842 6.102 20 6.5 20H17.5C17.898 20 18.279 19.842 18.561 19.561C18.842 19.279 19 18.898 19 18.5V14"
      />
    </svg>
  );
}
