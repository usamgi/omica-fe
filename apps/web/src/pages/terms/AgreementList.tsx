import { Link } from 'react-router';

import { CheckIcon, ChevronRightIcon } from '@/shared/icons';

import { isAllAgreed, TERMS } from './terms';
import { useTermsAgreementStore } from './terms-store';

/**
 * @description 모두 동의 줄과 약관 항목 목록
 *
 * @remarks 항목 오른쪽 > 는 약관 상세(D)로 갑니다.
 * @name AgreementList
 */
export function AgreementList() {
  const agreed = useTermsAgreementStore((state) => state.agreed);
  const toggle = useTermsAgreementStore((state) => state.toggle);
  const toggleAll = useTermsAgreementStore((state) => state.toggleAll);
  const allAgreed = isAllAgreed(agreed);

  return (
    <div className="flex flex-col gap-4 px-4">
      <label className="flex h-14 items-center gap-3 rounded-full border border-grey-100 bg-white pr-4 pl-4.5">
        <input type="checkbox" checked={allAgreed} onChange={toggleAll} className="peer sr-only" />
        <span
          className={`flex size-6 shrink-0 items-center justify-center rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-salmon-600 ${allAgreed ? 'bg-salmon-600 text-white' : 'border-[1.5px] border-grey-200 bg-white text-grey-400'}`}
        >
          <CheckIcon className="size-4" />
        </span>
        <span className="flex-1 text-body-m-semibold text-grey-900">
          모두 동의 (선택 정보 포함)
        </span>
        <ChevronRightIcon className="size-5 shrink-0 text-grey-1000" />
      </label>

      <ul className="flex flex-col rounded-3xl border border-grey-100 bg-white py-1.5">
        {TERMS.map((term) => {
          const label = `${term.label} (${term.isRequired ? '필수' : '선택'})`;
          const isAgreed = agreed.includes(term.id);

          return (
            <li key={term.id} className="flex h-11 items-center gap-3 pr-4 pl-5">
              <label className="flex flex-1 items-center gap-3">
                <input
                  type="checkbox"
                  checked={isAgreed}
                  onChange={() => toggle(term.id)}
                  className="peer sr-only"
                />
                <CheckIcon
                  className={`size-5 shrink-0 rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-salmon-600 ${isAgreed ? 'text-salmon-600' : 'text-grey-400'}`}
                />
                <span className="text-body-s-medium text-grey-900">{label}</span>
              </label>
              {term.detail ? (
                <Link to={`/terms/${term.id}`} aria-label={`${term.detail.title} 자세히 보기`}>
                  <ChevronRightIcon className="size-5 text-grey-1000" />
                </Link>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
