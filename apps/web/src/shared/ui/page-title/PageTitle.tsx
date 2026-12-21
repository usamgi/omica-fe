import type { ReactNode } from 'react';

interface PageTitleProps {
  /** 화면의 `h1`입니다. 줄을 나누려면 `<br />`을 넣습니다. */
  title: ReactNode;
  /** 없으면 제목만 그립니다. */
  description?: ReactNode;
}

/** 온보딩, 그룹 만들기처럼 무언가를 입력받는 화면 위쪽의 큰 제목과 보조 설명입니다. */
export function PageTitle({ title, description }: PageTitleProps) {
  return (
    <div className="flex flex-col gap-4 px-4 py-2">
      <h1 className="text-heading-h1 text-grey-900">{title}</h1>
      {description ? <p className="text-body-l-semibold text-grey-500">{description}</p> : null}
    </div>
  );
}
