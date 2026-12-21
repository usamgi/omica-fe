import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { TodayWord } from './TodayWord';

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

  it('접힌 채로 시작하면 단어 칩만 보인다', () => {
    render(<TodayWord mission={{ word: '하늘' }} isInitiallyFolded />);

    expect(screen.getByRole('button', { name: '오늘의 키워드 하늘' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '접기' })).not.toBeInTheDocument();
  });

  it('단어가 없으면 안내 문구를 보여 준다', () => {
    render(<TodayWord mission={null} />);

    expect(screen.getByText('오늘의 키워드가 아직 없어요')).toBeInTheDocument();
  });
});
