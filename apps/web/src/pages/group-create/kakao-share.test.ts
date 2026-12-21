import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const INVITE = { text: '초대 문구', link: 'https://omica.app/i/AB12CD34' };

function fakeKakao({ isInitialized = false } = {}) {
  return {
    init: vi.fn(),
    isInitialized: vi.fn(() => isInitialized),
    Share: { sendDefault: vi.fn() },
  };
}

/** 모듈 안의 불러오기 상태를 테스트마다 새로 시작합니다. */
async function importKakaoShare() {
  vi.resetModules();
  return import('./kakao-share');
}

describe('shareInviteToKakao', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_KAKAO_JAVASCRIPT_KEY', 'js-key');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    delete window.Kakao;
    document.head.querySelectorAll('script').forEach((script) => script.remove());
  });

  it('SDK를 키로 초기화하고, 초대 문구와 참여하기 버튼을 보낸다', async () => {
    const kakao = fakeKakao();
    window.Kakao = kakao;
    const { shareInviteToKakao } = await importKakaoShare();

    await shareInviteToKakao(INVITE);

    expect(kakao.init).toHaveBeenCalledWith('js-key');
    expect(kakao.Share.sendDefault).toHaveBeenCalledWith({
      objectType: 'text',
      text: '초대 문구',
      link: { mobileWebUrl: INVITE.link, webUrl: INVITE.link },
      buttonTitle: '참여하기',
    });
  });

  it('이미 초기화돼 있으면 다시 초기화하지 않는다', async () => {
    const kakao = fakeKakao({ isInitialized: true });
    window.Kakao = kakao;
    const { shareInviteToKakao } = await importKakaoShare();

    await shareInviteToKakao(INVITE);

    expect(kakao.init).not.toHaveBeenCalled();
  });

  it('SDK가 없으면 스크립트를 붙이고, 불러온 뒤에 공유한다', async () => {
    const { shareInviteToKakao } = await importKakaoShare();

    const sharing = shareInviteToKakao(INVITE);
    const script = document.head.querySelector('script');
    expect(script?.src).toContain('kakao_js_sdk');
    const kakao = fakeKakao();
    window.Kakao = kakao;
    script?.dispatchEvent(new Event('load'));
    await sharing;

    expect(kakao.Share.sendDefault).toHaveBeenCalledOnce();
  });

  it('키가 없으면 스크립트를 붙이지 않고 거절한다', async () => {
    vi.stubEnv('VITE_KAKAO_JAVASCRIPT_KEY', '');
    const { shareInviteToKakao } = await importKakaoShare();

    await expect(shareInviteToKakao(INVITE)).rejects.toThrow();
    expect(document.head.querySelector('script')).toBeNull();
  });

  it('스크립트를 불러오지 못하면 거절하고, 다음에 다시 시도한다', async () => {
    const { shareInviteToKakao } = await importKakaoShare();

    const first = shareInviteToKakao(INVITE);
    document.head.querySelector('script')?.dispatchEvent(new Event('error'));
    await expect(first).rejects.toThrow();

    void shareInviteToKakao(INVITE).catch(() => {});
    expect(document.head.querySelectorAll('script')).toHaveLength(2);
  });
});
