import type { IconProps } from './types';

export default function CameraIcon({ className = 'size-6', title }: IconProps) {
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
        d="M4 8.5C4 7.837 4.263 7.201 4.732 6.732C5.201 6.263 5.837 6 6.5 6H8.3L9.7 4H14.3L15.7 6H17.5C18.163 6 18.799 6.263 19.268 6.732C19.737 7.201 20 7.837 20 8.5V17.5C20 18.163 19.737 18.799 19.268 19.268C18.799 19.737 18.163 20 17.5 20H6.5C5.837 20 5.201 19.737 4.732 19.268C4.263 18.799 4 18.163 4 17.5V8.5Z"
      />
      <path
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
        d="M15.4 12.8C15.4 14.678 13.878 16.2 12 16.2C10.122 16.2 8.6 14.678 8.6 12.8C8.6 10.922 10.122 9.4 12 9.4C13.878 9.4 15.4 10.922 15.4 12.8Z"
      />
    </svg>
  );
}
