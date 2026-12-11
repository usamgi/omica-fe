interface ImportMetaEnv {
  /** 백엔드 주소. `apps/web/.env.example` 참고 */
  readonly VITE_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
