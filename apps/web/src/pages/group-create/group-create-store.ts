import { create } from 'zustand';

import type { RoomCreateResponse } from '@/services/rooms/rooms-types';

interface GroupCreateState {
  name: string;
  emoji: string | null;
  nickname: string;
  /** 서버가 만든 그룹. 만들기 전에는 `null`이고, 초대 화면이 씁니다. */
  createdRoom: RoomCreateResponse | null;
  setName: (name: string) => void;
  selectEmoji: (emoji: string) => void;
  setNickname: (nickname: string) => void;
  setCreatedRoom: (room: RoomCreateResponse) => void;
}

/** 그룹 만들기는 이름, 대표 이모지, 닉네임 화면을 차례로 지나므로 입력을 화면 밖에 둡니다. */
export const useGroupCreateStore = create<GroupCreateState>()((set) => ({
  name: '',
  emoji: null,
  nickname: '',
  createdRoom: null,
  setName: (name) => set({ name }),
  selectEmoji: (emoji) => set({ emoji }),
  setNickname: (nickname) => set({ nickname }),
  setCreatedRoom: (createdRoom) => set({ createdRoom }),
}));
