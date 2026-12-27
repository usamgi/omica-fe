import { CheckIcon, ErrorIcon } from '@/shared/icons';

import { useToastStore } from './toast-store';

/** 앱에 한 번만 둡니다. 띄우는 것은 `useToast`로 합니다. */
export function Toast() {
  const showCount = useToastStore((state) => state.showCount);
  const message = useToastStore((state) => state.message);
  const hasCheck = useToastStore((state) => state.hasCheck);
  const hasError = useToastStore((state) => state.hasError);
  const isOpen = useToastStore((state) => state.isOpen);
  const bottomOffset = useToastStore((state) => state.bottomOffset);

  return (
    <>
      <div role="status" aria-live="polite" className="sr-only">
        {isOpen ? <span key={showCount}>{message}</span> : null}
      </div>
      <div
        aria-hidden
        style={{ bottom: `calc(env(safe-area-inset-bottom) + ${bottomOffset}px)` }}
        className={`pointer-events-none fixed left-1/2 z-50 flex w-max max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-1.5 rounded-3xl bg-grey-900 py-2.5 pr-4 pl-3.5 inset-ring inset-ring-grey-600 transition-[opacity,translate,scale] duration-[320ms,380ms,380ms] ease-[ease,var(--ease-bounce),var(--ease-bounce)] ${isOpen ? 'opacity-100' : 'translate-y-4 scale-96 opacity-0 motion-reduce:translate-y-0 motion-reduce:scale-100'}`}
      >
        {hasCheck ? <CheckIcon className="size-4 shrink-0 text-salmon-600" /> : null}
        {hasError ? <ErrorIcon className="size-4 shrink-0 text-red-500" /> : null}
        <span className="text-body-s-semibold break-keep text-white">{message}</span>
      </div>
    </>
  );
}
