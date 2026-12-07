import { defineConfig } from 'vitest/config';

// 앱은 훅·유틸 같은 순수 TS 로직만 테스트한다. react-native를 import하는 파일은 Vitest에서 돌지 않는다
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: { include: ['src/**/*.test.ts'] },
});
