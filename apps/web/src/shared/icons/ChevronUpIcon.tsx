import type { IconProps } from './types';

export default function ChevronUpIcon({ className = 'size-5', title }: IconProps) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 20 20"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
        d="M5 12.0833L10 7.08333L15 12.0833"
      />
    </svg>
  );
}
