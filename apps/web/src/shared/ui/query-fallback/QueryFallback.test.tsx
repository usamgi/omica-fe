import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/shared/api/api-fetch';

import { QueryFallback } from './QueryFallback';

describe('QueryFallback', () => {
  it('읽는 중이면 대상과 받침에 맞는 조사로 안내한다', () => {
    render(<QueryFallback subject="알림" isPending error={null} onRetry={vi.fn()} />);

    expect(screen.getByText('알림을 불러오는 중이에요')).toBeInTheDocument();
  });

  it('실패하면 대상을 말하고, 다시 해 볼 만한 실패면 다시 시도를 누를 수 있다', async () => {
    const onRetry = vi.fn();
    const error = new ApiError(0, '', { code: 'NETWORK_ERROR' });
    render(<QueryFallback subject="사진" isPending={false} error={error} onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('사진을 불러오지 못했어요');
    await userEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('다시 해도 같은 실패면 다시 시도 버튼이 없다', () => {
    const error = new ApiError(404, '', { code: 'RESOURCE_NOT_FOUND' });
    render(<QueryFallback subject="공지" isPending={false} error={error} onRetry={vi.fn()} />);

    expect(screen.getByRole('alert')).toHaveTextContent('공지를 불러오지 못했어요');
    expect(screen.queryByRole('button', { name: '다시 시도' })).not.toBeInTheDocument();
  });
});
