import type { IconProps } from '@/shared/icons/types';

type FlipIconProps = Pick<IconProps, 'className'>;

export function FlipIcon({ className }: FlipIconProps) {
  return (
    <svg className={className} viewBox="0 0 52 52" fill="none" aria-hidden>
      <path
        d="M22.382 33.2369H13.3366V42.2822M29.6182 18.7644H38.6636V9.71902M12.5822 20.5789C13.5968 18.0687 15.2951 15.8934 17.4841 14.3002C19.6732 12.7071 22.2653 11.7599 24.9658 11.5664C27.6663 11.3729 30.367 11.9407 32.7609 13.2055C35.1548 14.4702 37.1459 16.3811 38.508 18.7209M39.4197 31.4224C38.4054 33.933 36.7071 36.1088 34.5179 37.7023C32.3286 39.2958 29.7362 40.2432 27.0354 40.4367C24.3345 40.6302 21.6335 40.0622 19.2394 38.7971C16.8453 37.532 14.8541 35.6207 13.4922 33.2803"
        stroke="currentColor"
        strokeWidth="2.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
