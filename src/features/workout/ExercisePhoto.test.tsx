import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import photos from '@/data/exercisePhotos.json';
import { ExercisePhoto, getExercisePhoto } from './ExercisePhoto';

describe('ExercisePhoto', () => {
  test('shows a real exercise photo with its open licence credit', () => {
    render(<ExercisePhoto exerciseId="leg-press" />);

    const img = screen.getByRole('img', { name: /Жим ногами/ });
    expect(img.getAttribute('src')).toMatch(/exercises\/leg-press\.(png|jpg|webp)$/);
    expect(screen.getByText(/Фото: wger\.de/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Лицензия/ })).toHaveAttribute('rel', 'noreferrer');
  });

  test('renders nothing for exercises without a licensed photo', () => {
    expect(getExercisePhoto('dead-bug')).toBeUndefined();
    const view = render(<ExercisePhoto exerciseId="dead-bug" />);
    expect(view.container).toBeEmptyDOMElement();
  });

  test('every photo entry carries author, licence and source', () => {
    for (const photo of Object.values(photos)) {
      expect(photo.author).not.toBe('');
      expect(photo.license).not.toBe('');
      expect(photo.source).toMatch(/^https:\/\/wger\.de\//);
    }
  });
});
