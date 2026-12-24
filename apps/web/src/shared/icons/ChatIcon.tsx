import type { IconProps } from './types';

export default function ChatIcon({ className = 'size-6', title }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 36 36"
      fill="currentColor"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path d="M5.55 13.5H21.45C23.25 13.5 24.75 15 24.75 16.8V25.95C24.75 27.75 23.25 29.25 21.45 29.25H10.65L7.05 32.85C6.45 33.45 5.85 33.225 5.85 32.4V29.25H5.55C3.75 29.25 2.25 27.75 2.25 25.95V16.8C2.25 15 3.75 13.5 5.55 13.5Z" />
      <path d="M14.55 3.75H30.45C32.25 3.75 33.75 5.25 33.75 7.05V16.2C33.75 18 32.25 19.5 30.45 19.5V23.1C30.45 23.925 29.85 24.15 29.25 23.55L27 21.3V16.8C27 13.74 24.51 11.25 21.45 11.25H11.25V7.05C11.25 5.25 12.75 3.75 14.55 3.75Z" />
    </svg>
  );
}
