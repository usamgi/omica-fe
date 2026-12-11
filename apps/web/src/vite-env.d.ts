interface ImportMetaEnv {
  /** 백엔드 주소. `apps/web/.env.example` 참고 */
  readonly VITE_API_BASE_URL: string;
  /** 카카오톡 공유에 쓰는 카카오 JavaScript 키. 없으면 공유하지 못했다고 알립니다 */
  readonly VITE_KAKAO_JAVASCRIPT_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
