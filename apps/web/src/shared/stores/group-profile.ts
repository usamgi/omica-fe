import { create } from 'zustand';

interface GroupProfileState {
  name: string;
  /** 그룹 대표 이모지 */
  emoji: string;
  /** 이 그룹에서 쓰는 내 닉네임 */
  myNickname: string;
  setName: (name: string) => void;
  setEmoji: (emoji: string) => void;
  setMyNickname: (myNickname: string) => void;
}

/**
 * @description 그룹 내 설정과 그룹 이름·이모지·내 닉네임 수정 화면이 함께 보는 그룹 이름, 대표 이모지, 내 닉네임
 *
 * @remarks 서버가 붙기 전이라 시안의 그룹 하나로 시작하고, 수정하면 이 값만 바뀝니다. 서버가 붙으면 그룹 정보는 서버에서 읽습니다.
 * @public
 */
export const useGroupProfileStore = create<GroupProfileState>()((set) => ({
  name: '우3기',
  emoji: '🐣',
  myNickname: '셀린',
  setName: (name) => set({ name }),
  setEmoji: (emoji) => set({ emoji }),
  setMyNickname: (myNickname) => set({ myNickname }),
}));
