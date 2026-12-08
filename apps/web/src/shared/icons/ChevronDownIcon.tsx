import type { IconProps } from './types';

export default function ChevronDownIcon({ className = 'size-4', title }: IconProps) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 16 16"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
        d="M3.5 6L8 10.5L12.5 6"
      />
    </svg>
  );
}
