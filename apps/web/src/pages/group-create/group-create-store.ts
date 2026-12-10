import { create } from 'zustand';

interface GroupCreateState {
  name: string;
  emoji: string | null;
  setName: (name: string) => void;
  selectEmoji: (emoji: string) => void;
}

/** 그룹 만들기는 이름, 대표 이모지, 닉네임 화면을 차례로 지나므로 입력을 화면 밖에 둡니다. */
export const useGroupCreateStore = create<GroupCreateState>()((set) => ({
  name: '',
  emoji: null,
  setName: (name) => set({ name }),
  selectEmoji: (emoji) => set({ emoji }),
}));
