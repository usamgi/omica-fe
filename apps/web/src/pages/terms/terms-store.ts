import { create } from 'zustand';

import { agreeTerm, toggleAllTerms, toggleTerm, type TermId } from './terms';

interface TermsAgreementState {
  agreed: TermId[];
  toggle: (id: TermId) => void;
  /** 약관 상세에서 동의를 누르면 부릅니다. 이미 체크돼 있어도 풀지 않습니다. */
  agree: (id: TermId) => void;
  toggleAll: () => void;
}

/** 약관 상세(D)에서 동의하고 돌아와도 체크가 남도록 화면 밖에 둡니다. */
export const useTermsAgreementStore = create<TermsAgreementState>()((set) => ({
  agreed: [],
  toggle: (id) => set((state) => ({ agreed: toggleTerm(state.agreed, id) })),
  agree: (id) => set((state) => ({ agreed: agreeTerm(state.agreed, id) })),
  toggleAll: () => set((state) => ({ agreed: toggleAllTerms(state.agreed) })),
}));
