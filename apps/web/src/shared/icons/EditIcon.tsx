import type { IconProps } from './types';

export default function EditIcon({ className = 'size-6', title }: IconProps) {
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
        d="M14.5 5.5L18.5 9.5L9 19H5V15L14.5 5.5Z"
      />
    </svg>
  );
}
