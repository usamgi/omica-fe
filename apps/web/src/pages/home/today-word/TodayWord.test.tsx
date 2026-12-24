import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act, createRef } from 'react';
import { describe, expect, it } from 'vitest';

import { TodayWord, type TodayWordHandle } from './TodayWord';

describe('TodayWord', () => {
  it('접기를 누르면 단어 칩으로 바뀌고, 칩을 누르면 다시 펼쳐진다', async () => {
    render(<TodayWord mission={{ word: '하늘' }} />);
    expect(screen.queryByRole('button', { name: '오늘의 키워드 하늘' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '접기' }));

    const chip = screen.getByRole('button', { name: '오늘의 키워드 하늘' });
    expect(chip).toHaveAttribute('aria-expanded', 'false');
    expect(chip).toHaveFocus();
    expect(screen.queryByRole('button', { name: '접기' })).not.toBeInTheDocument();

    await userEvent.click(chip);

    expect(screen.getByRole('button', { name: '접기' })).toHaveFocus();
  });

  it('접힌 채로 시작하면 단어 칩과 남은 시간이 보인다', () => {
    render(<TodayWord mission={{ word: '하늘' }} isInitiallyFolded />);

    expect(screen.getByRole('button', { name: '오늘의 키워드 하늘' })).toBeInTheDocument();
    expect(screen.getByText(/남음$/, { ignore: '[aria-hidden="true"] *' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '접기' })).not.toBeInTheDocument();
  });

  it('판을 끄는 동안 카드와 칩이 숨고, 손을 떼면 접힌 칩으로 나온다', () => {
    const ref = createRef<TodayWordHandle>();
    render(<TodayWord ref={ref} mission={{ word: '하늘' }} />);

    act(() => ref.current?.hide());
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    act(() => ref.current?.showFolded());
    expect(screen.getByRole('button', { name: '오늘의 키워드 하늘' })).not.toHaveFocus();
    expect(screen.queryByRole('button', { name: '접기' })).not.toBeInTheDocument();
  });

  it.each([
    ['펼친 카드', false, '접기'],
    ['접힌 칩', true, '오늘의 키워드 하늘'],
  ])('%s에 포커스가 있을 때 판을 끌면 나온 칩으로 포커스를 돌려준다', (_label, isFolded, name) => {
    const ref = createRef<TodayWordHandle>();
    render(<TodayWord ref={ref} mission={{ word: '하늘' }} isInitiallyFolded={isFolded} />);
    screen.getByRole('button', { name }).focus();

    act(() => ref.current?.hide());
    act(() => ref.current?.showFolded());

    expect(screen.getByRole('button', { name: '오늘의 키워드 하늘' })).toHaveFocus();
  });

  it('단어가 없으면 안내 문구를 보여 준다', () => {
    render(<TodayWord mission={null} />);

    expect(screen.getByText('오늘의 키워드가 아직 없어요')).toBeInTheDocument();
  });
});
