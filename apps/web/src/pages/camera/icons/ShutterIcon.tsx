import type { IconProps } from '@/shared/icons/types';

type ShutterIconProps = Pick<IconProps, 'className'>;

export function ShutterIcon({ className }: ShutterIconProps) {
  return (
    <svg className={className} viewBox="0 0 88 88" fill="none" aria-hidden>
      <circle cx="44.2327" cy="44.2336" r="35.9184" fill="currentColor" />
      <circle cx="44" cy="44" r="42.272" stroke="currentColor" strokeWidth="3.456" />
    </svg>
  );
}
