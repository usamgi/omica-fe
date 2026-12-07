import type { IconProps } from './types';

export default function CopyIcon({ className = 'size-6', title }: IconProps) {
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
        d="M10.5 8H17.5C18.881 8 20 9.119 20 10.5V17.5C20 18.881 18.881 20 17.5 20H10.5C9.119 20 8 18.881 8 17.5V10.5C8 9.119 9.119 8 10.5 8Z"
      />
      <path
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
        d="M16 8V6.5C16 5.837 15.737 5.201 15.268 4.732C14.799 4.263 14.163 4 13.5 4H6.5C5.837 4 5.201 4.263 4.732 4.732C4.263 5.201 4 5.837 4 6.5V13.5C4 14.163 4.263 14.799 4.732 15.268C5.201 15.737 5.837 16 6.5 16H8"
      />
    </svg>
  );
}
