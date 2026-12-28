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
  vi.restoreAllMocks();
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

describe('PhotoPreview 사진을 키보드 위로 올릴 때', () => {
  const photoFrame = () => screen.getByAltText('방금 찍은 사진').parentElement;

  it('Android에서는 움직임 없이 바로 올린다', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Linux; Android 15; wv)');
    renderPreview('');

    expect(photoFrame()).not.toHaveClass('transition-[translate]');
  });

  it('아이폰에서는 서서히 올린다', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (iPhone; CPU iPhone OS)');
    renderPreview('');

    expect(photoFrame()).toHaveClass('transition-[translate]');
  });
});
