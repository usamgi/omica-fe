import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { TodayWord } from './TodayWord';

describe('TodayWord', () => {
  it('접기를 누르면 단어 칩으로 바뀌고, 칩을 누르면 다시 펼쳐진다', async () => {
    render(<TodayWord mission={{ word: '하늘' }} onCommunity={vi.fn()} />);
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
    render(<TodayWord mission={{ word: '하늘' }} isInitiallyFolded onCommunity={vi.fn()} />);

    expect(screen.getByRole('button', { name: '오늘의 키워드 하늘' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '접기' })).not.toBeInTheDocument();
  });

  it('단어가 없으면 안내 문구를 보여 준다', () => {
    render(<TodayWord mission={null} onCommunity={vi.fn()} />);

    expect(screen.getByText('오늘의 키워드가 아직 없어요')).toBeInTheDocument();
  });

  describe('내 그룹/커뮤니티 전환', () => {
    it('펼친 카드 아래에서 내 그룹이 눌려 있고, 커뮤니티를 눌러도 선택은 그대로 둔 채 알린다', async () => {
      const onCommunity = vi.fn();
      render(<TodayWord mission={{ word: '하늘' }} onCommunity={onCommunity} />);
      const myGroups = screen.getByRole('button', { name: '내 그룹' });
      const community = screen.getByRole('button', { name: '커뮤니티' });
      expect(myGroups).toHaveAttribute('aria-pressed', 'true');
      expect(community).toHaveAttribute('aria-pressed', 'false');

      await userEvent.click(community);

      expect(onCommunity).toHaveBeenCalledTimes(1);
      expect(myGroups).toHaveAttribute('aria-pressed', 'true');
      expect(community).toHaveAttribute('aria-pressed', 'false');
    });

    it('접으면 단어 칩 옆의 작은 전환 버튼으로 바뀌고, 글자가 숨어도 버튼 이름으로 누를 수 있다', async () => {
      const onCommunity = vi.fn();
      render(<TodayWord mission={{ word: '하늘' }} isInitiallyFolded onCommunity={onCommunity} />);

      expect(screen.getAllByRole('button', { name: '내 그룹' })).toHaveLength(1);
      await userEvent.click(screen.getByRole('button', { name: '커뮤니티' }));

      expect(onCommunity).toHaveBeenCalledTimes(1);
    });
  });
});
