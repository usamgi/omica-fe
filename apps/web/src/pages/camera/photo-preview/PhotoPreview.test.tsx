import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PhotoPreview } from './PhotoPreview';

const PLACEHOLDER = '텍스트를 입력하세요..';

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('CSS', { supports: () => true });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function renderPreview(caption: string) {
  render(
    <PhotoPreview
      photoUrl="blob:shot"
      caption={caption}
      onCaptionChange={vi.fn()}
      onDone={vi.fn()}
    />,
  );

  return screen.getByRole('textbox', { name: '한마디' });
}

describe('PhotoPreview 아이폰에서 입력창이 투명한 동안', () => {
  it('안내 문구를 대신 보이고, 입력창이 다시 보이면 거둔다', () => {
    const input = renderPreview('');

    expect(input.style.opacity).toBe('0');
    expect(input).toHaveAttribute('data-concealed');
    expect(screen.getByText(PLACEHOLDER)).toHaveClass('invisible', 'peer-data-concealed:visible');

    act(() => vi.runAllTimers());

    expect(input.style.opacity).toBe('');
    expect(input).not.toHaveAttribute('data-concealed');
  });

  it('쓰던 한마디가 있으면 안내 문구 대신 그 글자를 보인다', () => {
    renderPreview('노을이 예뻐요');

    expect(screen.getByText('노을이 예뻐요')).toHaveClass('peer-data-concealed:visible');
    expect(screen.queryByText(PLACEHOLDER)).toBeNull();
  });
});
