import type { IconProps } from '@/shared/icons/types';

export function UserIcon({ className = 'size-6', title }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <g
        transform="translate(3.125 3.125)"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12.8752 4.875C12.8752 7.08414 11.0844 8.875 8.87524 8.875C6.6661 8.875 4.87524 7.08414 4.87524 4.875C4.87524 2.66586 6.6661 0.875 8.87524 0.875C11.0844 0.875 12.8752 2.66586 12.8752 4.875Z" />
        <path d="M0.875237 16.375C2.37524 12.375 5.37524 10.875 8.87524 10.875C12.3752 10.875 15.3752 12.375 16.8752 16.375" />
      </g>
    </svg>
  );
}
