/** 개발 중에 저장 실패 화면을 보려고 넣는 닉네임입니다. 이 닉네임으로 바꾸면 저장에 실패합니다. */
export const MOCK_SAVE_FAIL_NICKNAME = '실패';

/** 서버 대신 닉네임을 저장합니다. 닉네임이 `MOCK_SAVE_FAIL_NICKNAME`이면 실패합니다. */
export function saveMockNickname(nickname: string): Promise<void> {
  if (nickname === MOCK_SAVE_FAIL_NICKNAME) {
    return Promise.reject(new Error('닉네임을 저장하지 못했습니다.'));
  }
  return Promise.resolve();
}
