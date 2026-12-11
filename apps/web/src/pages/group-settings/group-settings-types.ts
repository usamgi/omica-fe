/** 그룹 내 설정 화면이 보여 주는 그룹 정보. 이름, 대표 이모지, 내 닉네임은 `useGroupProfileStore`에 있습니다. */
export interface GroupSettings {
  id: string;
  /** 개설일. `YYYY-MM-DD`입니다. */
  createdAt: string;
}

/** 그룹 멤버 한 명 */
export interface GroupMember {
  id: string;
  nickname: string;
  avatarUrl: string;
  /** 나면 `true`. 이름 오른쪽에 '나'가 붙습니다. */
  isMe: boolean;
}
