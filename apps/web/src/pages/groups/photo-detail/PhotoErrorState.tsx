import { CloseIcon } from '@/shared/icons';

/**
 * @description 사진을 볼 수 없을 때 Top Bar 아래를 채우는 어두운 안내 (ROM-04s)
 *
 * @param code 원인을 가리키는 코드. 문의할 때 알려 줄 수 있게 그대로 보입니다.
 */
export function PhotoErrorState({ code }: { code: string }) {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-8 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-white-opacity-100 text-white-opacity-800 inset-ring inset-ring-white-opacity-100 backdrop-blur-400">
        <CloseIcon />
      </span>
      <span aria-hidden className="h-2" />
      <h2 className="text-title-name text-white">앗, 문제가 생겼어요</h2>
      <p className="text-body-s-medium text-grey-300">이전 화면으로 돌아가 다시 시도해 주세요</p>
      <span aria-hidden className="h-1" />
      <p className="rounded-lg bg-white-opacity-100 px-2.5 py-1 text-caption-m-medium text-grey-300/60">
        {code}
      </p>
    </section>
  );
}
