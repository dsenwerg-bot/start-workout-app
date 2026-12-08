import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { MotionDiagram } from './MotionDiagram';

describe('MotionDiagram', () => {
  test('shows a labelled diagram for known movement patterns', () => {
    const cases = [
      ['squat', 'Приседание'],
      ['hinge', 'Наклон/тяга'],
      ['push_h', 'Жим горизонтально'],
      ['pull_v', 'Подтягивание'],
      ['core', 'Планка/кор'],
    ] as const;

    for (const [pattern, label] of cases) {
      const view = render(<MotionDiagram pattern={pattern} />);
      expect(screen.getByRole('img', { name: `Схема движения: ${label}` })).toBeInTheDocument();
      expect(screen.getByText(label)).toBeInTheDocument();
      view.unmount();
    }
  });

  test('falls back safely for an unknown pattern', () => {
    render(<MotionDiagram pattern="unknown" />);
    expect(screen.getByRole('img', { name: 'Схема движения: Упражнение' })).toBeInTheDocument();
  });
});
