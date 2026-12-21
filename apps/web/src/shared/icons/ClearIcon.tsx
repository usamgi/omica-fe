import type { IconProps } from './types';

export default function ClearIcon({ className = 'size-6', title }: IconProps) {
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
        className="fill-grey-200"
        d="M12 21C16.971 21 21 16.971 21 12C21 7.029 16.971 3 12 3C7.029 3 3 7.029 3 12C3 16.971 7.029 21 12 21Z"
      />
      <path className="fill-grey-200" d="M9 9L15 15ZM15 9L9 15Z" />
      <path
        className="stroke-white"
        strokeWidth="1.75"
        strokeLinecap="round"
        d="M9 9L15 15M15 9L9 15"
      />
    </svg>
  );
}
