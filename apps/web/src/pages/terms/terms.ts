interface TermDetail {
  /** 약관 상세 화면의 상단 바 제목 */
  title: string;
  /** 약관 본문 웹 페이지 주소. 정해지기 전에는 `null`이고, 그동안 상세 화면은 자리 표시를 보여 줍니다. */
  url: string | null;
}

/** 약관 동의 화면의 항목. 필수 3개와 선택 1개입니다. `detail`이 없으면 상세로 가는 > 가 없습니다. */
export const TERMS = [
  { id: 'age', label: '만 14세 이상입니다.', isRequired: true, detail: null },
  {
    id: 'service',
    label: '서비스 이용약관에 동의',
    isRequired: true,
    detail: { title: '서비스 이용 약관', url: null },
  },
  {
    id: 'privacy',
    label: '개인정보 수집 및 이용에 동의',
    isRequired: true,
    detail: { title: '개인정보처리방침', url: null },
  },
  {
    id: 'marketing',
    label: '광고 및 마케팅 수신에 동의',
    isRequired: false,
    detail: { title: '광고 및 마케팅 수신', url: null },
  },
] as const satisfies readonly {
  id: string;
  label: string;
  isRequired: boolean;
  detail: TermDetail | null;
}[];

export type TermId = (typeof TERMS)[number]['id'];

const ALL_TERM_IDS = TERMS.map((term) => term.id);
const REQUIRED_TERM_IDS = TERMS.filter((term) => term.isRequired).map((term) => term.id);

/** 모든 항목에 동의했는지 봅니다. */
export function isAllAgreed(agreed: readonly TermId[]) {
  return ALL_TERM_IDS.every((id) => agreed.includes(id));
}

/** 필수 항목에 모두 동의해 다음으로 갈 수 있는지 봅니다. */
export function hasAgreedRequired(agreed: readonly TermId[]) {
  return REQUIRED_TERM_IDS.every((id) => agreed.includes(id));
}

/** 한 항목의 동의를 뒤집은 목록을 돌려줍니다. */
export function toggleTerm(agreed: readonly TermId[], id: TermId): TermId[] {
  return agreed.includes(id) ? agreed.filter((agreedId) => agreedId !== id) : [...agreed, id];
}

/** 모두 동의돼 있으면 전부 풀고, 아니면 전부 동의한 목록을 돌려줍니다. */
export function toggleAllTerms(agreed: readonly TermId[]): TermId[] {
  return isAllAgreed(agreed) ? [] : [...ALL_TERM_IDS];
}

/** 한 항목에 동의한 목록을 돌려줍니다. 이미 동의했으면 그대로 둡니다. */
export function agreeTerm(agreed: readonly TermId[], id: TermId): TermId[] {
  return agreed.includes(id) ? [...agreed] : [...agreed, id];
}

interface TermWithDetail {
  id: TermId;
  detail: TermDetail;
}

/** 주소의 `termId`로 상세가 있는 약관을 찾습니다. 없거나 상세가 없는 항목이면 `undefined`입니다. */
export function findTermWithDetail(termId: string | undefined): TermWithDetail | undefined {
  const term = TERMS.find(({ id }) => id === termId);
  return term?.detail ? { id: term.id, detail: term.detail } : undefined;
}
