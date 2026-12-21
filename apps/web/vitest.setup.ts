import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';

// globals를 켜지 않아 Testing Library의 자동 cleanup이 걸리지 않으므로 직접 등록한다
afterEach(() => {
  cleanup();
});
