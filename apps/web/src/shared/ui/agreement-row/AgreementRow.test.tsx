import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { AgreementRow } from './AgreementRow';

describe('AgreementRow', () => {
  it('줄을 누르면 onChange가 불린다', async () => {
    const onChange = vi.fn();
    render(<AgreementRow label="위 내용을 모두 확인했어요" checked={false} onChange={onChange} />);

    await userEvent.click(screen.getByText('위 내용을 모두 확인했어요'));

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('checked 값을 체크박스 상태로 알린다', () => {
    render(<AgreementRow label="위 내용을 모두 확인했어요" checked onChange={vi.fn()} />);

    expect(screen.getByRole('checkbox', { name: '위 내용을 모두 확인했어요' })).toBeChecked();
  });
});
