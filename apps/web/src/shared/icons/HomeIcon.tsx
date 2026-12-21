import type { IconProps } from './types';

export default function HomeIcon({ className = 'size-6', title }: IconProps) {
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
        d="M4 10.5L12 4L20 10.5V19C20 19.265 19.895 19.52 19.707 19.707C19.52 19.895 19.265 20 19 20H14.5V14.5H9.5V20H5C4.735 20 4.48 19.895 4.293 19.707C4.105 19.52 4 19.265 4 19V10.5Z"
      />
    </svg>
  );
}
