/** 카카오 JavaScript SDK. 새 버전으로 올릴 때는 카카오 문서의 다운로드 페이지에서 버전을 확인합니다. */
const KAKAO_SDK_URL = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js';

interface KakaoTextTemplate {
  objectType: 'text';
  text: string;
  link: { mobileWebUrl: string; webUrl: string };
  buttonTitle: string;
}

interface KakaoSdk {
  init: (appKey: string) => void;
  isInitialized: () => boolean;
  Share: { sendDefault: (template: KakaoTextTemplate) => void };
}

declare global {
  interface Window {
    Kakao?: KakaoSdk;
  }
}

let loading: Promise<KakaoSdk> | null = null;

/** SDK 스크립트를 한 번만 붙이고, 다 불러오면 JavaScript 키로 초기화합니다. */
function loadKakaoSdk() {
  loading ??= new Promise<KakaoSdk>((resolve, reject) => {
    const appKey = import.meta.env.VITE_KAKAO_JAVASCRIPT_KEY;
    if (!appKey) {
      reject(new Error('VITE_KAKAO_JAVASCRIPT_KEY가 없습니다'));
      return;
    }

    const ready = () => {
      const kakao = window.Kakao;
      if (!kakao) {
        reject(new Error('카카오 SDK를 불러오지 못했습니다'));
        return;
      }
      if (!kakao.isInitialized()) kakao.init(appKey);
      resolve(kakao);
    };

    if (window.Kakao) {
      ready();
      return;
    }
    const script = document.createElement('script');
    script.src = KAKAO_SDK_URL;
    script.crossOrigin = 'anonymous';
    script.onload = ready;
    script.onerror = () => reject(new Error('카카오 SDK를 불러오지 못했습니다'));
    document.head.append(script);
  }).catch((error: unknown) => {
    // 실패하면 다음에 다시 시도할 수 있게 비운다
    loading = null;
    throw error;
  });
  return loading;
}

/**
 * @description 카카오 SDK를 미리 불러 둡니다.
 *
 * @remarks 누른 뒤에 불러오면 PC 브라우저가 공유 창을 팝업으로 막을 수 있어, 공유 버튼이 보일 때 부릅니다. 실패는 공유할 때 다시 알리므로 여기서는 무시합니다.
 */
export function preloadKakaoSdk() {
  loadKakaoSdk().catch(() => {});
}

interface KakaoInviteShare {
  /** 링크를 뺀 초대 문구. 카카오 제한으로 200자를 넘지 않아야 합니다. */
  text: string;
  /** 참여하기 버튼이 여는 초대 링크. 카카오 앱의 웹 도메인에 등록된 도메인이어야 합니다. */
  link: string;
}

/**
 * @description 초대 문구와 참여하기 버튼을 카카오톡으로 공유합니다.
 *
 * @remarks 카카오 SDK를 감싼 얇은 어댑터라 화면 테스트는 이 모듈을 가짜로 바꿉니다. 키가 없거나 SDK를 불러오지 못하면 거절합니다.
 */
export async function shareInviteToKakao({ text, link }: KakaoInviteShare) {
  const kakao = await loadKakaoSdk();
  kakao.Share.sendDefault({
    objectType: 'text',
    text,
    link: { mobileWebUrl: link, webUrl: link },
    buttonTitle: '참여하기',
  });
}
