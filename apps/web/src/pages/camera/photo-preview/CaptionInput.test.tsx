import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { MAX_CAPTION_LENGTH } from '@/shared/lib/input-limits';

import { CaptionInput } from './CaptionInput';

function ControlledCaption({ onDone }: { onDone: (caption: string) => void }) {
  const [value, setValue] = useState('');

  return <CaptionInput value={value} onChange={setValue} onDone={onDone} />;
}

describe('CaptionInput', () => {
  it('처음 그려지면 입력에 포커스가 간다', () => {
    render(<ControlledCaption onDone={vi.fn()} />);

    expect(screen.getByRole('textbox', { name: '한마디' })).toHaveFocus();
  });

  it('붙여넣기로 한도를 넘으면 한도까지만 들어간다', async () => {
    render(<ControlledCaption onDone={vi.fn()} />);
    const input = screen.getByRole('textbox', { name: '한마디' });

    await userEvent.click(input);
    await userEvent.paste('가'.repeat(MAX_CAPTION_LENGTH + 5));

    expect(input).toHaveValue('가'.repeat(MAX_CAPTION_LENGTH));
  });

  it('한도에 닿으면 더 쳐도 들어가지 않고, 이모지도 1자로 센다', async () => {
    render(<ControlledCaption onDone={vi.fn()} />);
    const input = screen.getByRole('textbox', { name: '한마디' });
    const full = '😀'.repeat(MAX_CAPTION_LENGTH);

    await userEvent.click(input);
    await userEvent.paste(full);
    await userEvent.type(input, '가');

    expect(input).toHaveValue(full);
  });

  it('키보드의 완료를 누르면 앞뒤 공백을 지운 한마디로 불린다', async () => {
    const onDone = vi.fn();
    render(<ControlledCaption onDone={onDone} />);

    await userEvent.type(screen.getByRole('textbox', { name: '한마디' }), '  집 가고 싶다 {Enter}');

    expect(onDone).toHaveBeenCalledWith('집 가고 싶다');
  });

  it('비어 있어도 체크 버튼을 누르면 빈 한마디로 불린다', async () => {
    const onDone = vi.fn();
    render(<ControlledCaption onDone={onDone} />);

    await userEvent.click(screen.getByRole('button', { name: '한마디 완료' }));

    expect(onDone).toHaveBeenCalledWith('');
  });
});
