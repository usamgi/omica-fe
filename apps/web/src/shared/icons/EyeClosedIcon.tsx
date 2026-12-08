import type { IconProps } from './types';

export default function EyeClosedIcon({ className = 'size-6', title }: IconProps) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <g opacity="0.5">
        <path
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="currentColor"
          d="M3 9.5C4.9 12.9 8.1 14.75 12 14.75C15.9 14.75 19.1 12.9 21 9.5"
        />
        <path
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="currentColor"
          d="M12 14.75V17.75"
        />
        <path
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="currentColor"
          d="M7.4 13.6L6 16.2"
        />
        <path
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="currentColor"
          d="M16.6 13.6L18 16.2"
        />
        <path
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="currentColor"
          d="M4.4 11.6L2.6 13.4"
        />
        <path
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="currentColor"
          d="M19.6 11.6L21.4 13.4"
        />
      </g>
    </svg>
  );
}
