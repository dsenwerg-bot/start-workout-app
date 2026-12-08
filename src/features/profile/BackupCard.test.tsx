import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { useAppStore } from '@/features/store/useAppStore';
import { BackupCard } from './BackupCard';

beforeEach(() => {
  localStorage.clear();
  useAppStore.getState().resetAll();
});

describe('BackupCard', () => {
  test('downloads a JSON backup', () => {
    const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:backup');
    const revokeObjectURL = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(<BackupCard />);
    fireEvent.click(screen.getByRole('button', { name: /Скачать копию/ }));

    expect(createObjectURL).toHaveBeenCalled();
    expect(click).toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent('Резервная копия скачана');

    createObjectURL.mockRestore();
    revokeObjectURL.mockRestore();
    click.mockRestore();
  });

  test('shows an error for invalid pasted JSON', () => {
    render(<BackupCard />);
    fireEvent.click(screen.getByRole('button', { name: 'Вставить JSON вручную' }));
    fireEvent.change(screen.getByLabelText('JSON резервной копии'), {
      target: { value: '{' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Импортировать' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Не удалось прочитать JSON');
  });
});
