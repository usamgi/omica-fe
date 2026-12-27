const RECENT_EMOJIS_KEY = 'omica.recentEmojis';
/** 이모티콘 더보기 시트의 최근 탭 한 화면(한 줄 7개 × 3줄) */
export const MAX_RECENT_EMOJIS = 21;

/**
 * @description 이 기기에서 최근 붙인 이모티콘 보관함. 최근에 쓴 것이 앞에 오고, 같은 이모티콘은 한 번만 둡니다.
 *
 * @remarks
 * 최근 이모티콘을 주는 서버 API가 없어 localStorage에 둡니다. 계정이 섞이지 않도록 로그아웃과 탈퇴(`useEndSession`)에서 지웁니다.
 * @public
 */
export const recentEmojiStorage = {
  read(): string[] {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(RECENT_EMOJIS_KEY) ?? '[]');
      return Array.isArray(value)
        ? value.filter((item): item is string => typeof item === 'string')
        : [];
    } catch {
      return [];
    }
  },
  record(emoji: string) {
    const next = [emoji, ...this.read().filter((item) => item !== emoji)].slice(
      0,
      MAX_RECENT_EMOJIS,
    );
    localStorage.setItem(RECENT_EMOJIS_KEY, JSON.stringify(next));
  },
  clear() {
    localStorage.removeItem(RECENT_EMOJIS_KEY);
  },
};
