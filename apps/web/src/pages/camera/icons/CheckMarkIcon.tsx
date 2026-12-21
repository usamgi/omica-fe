import type { IconProps } from '@/shared/icons/types';

type CheckMarkIconProps = Pick<IconProps, 'className'>;

export function CheckMarkIcon({ className }: CheckMarkIconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M10.4168 17.3792L5.61676 12.5792C5.45948 12.3956 5.3773 12.1593 5.38663 11.9177C5.39596 11.6761 5.49612 11.4469 5.66709 11.276C5.83807 11.105 6.06725 11.0048 6.30886 10.9955C6.55047 10.9862 6.78671 11.0684 6.97036 11.2256L10.4168 14.672L16.9256 8.16323C17.1092 8.00596 17.3454 7.92378 17.587 7.93311C17.8287 7.94244 18.0578 8.0426 18.2288 8.21357C18.3998 8.38454 18.4999 8.61373 18.5093 8.85534C18.5186 9.09695 18.4364 9.33318 18.2792 9.51683L10.4168 17.3792Z"
        fill="currentColor"
      />
    </svg>
  );
}
