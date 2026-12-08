import photos from '@/data/exercisePhotos.json';
import { EXERCISES } from '@/data/exercises';

interface ExercisePhotoRecord {
  file: string;
  wgerId: number;
  title: string;
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
}

interface ExercisePhotoProps {
  exerciseId: string;
  className?: string;
}

const CATALOGUE = photos as Record<string, ExercisePhotoRecord>;

export function getExercisePhoto(exerciseId: string): ExercisePhotoRecord | undefined {
  return CATALOGUE[exerciseId];
}

/** Фото из открытой базы wger с обязательной атрибуцией автора и лицензии. */
export function ExercisePhoto({ exerciseId, className = '' }: ExercisePhotoProps) {
  const photo = getExercisePhoto(exerciseId);
  if (!photo) return null;

  const name = EXERCISES[exerciseId as keyof typeof EXERCISES]?.name ?? photo.title;
  const src = `${import.meta.env.BASE_URL}${photo.file}`;

  return (
    <figure className={`overflow-hidden rounded-2xl border border-line bg-white ${className}`}>
      <img
        src={src}
        alt={`${name}: фото выполнения`}
        loading="lazy"
        className="mx-auto block h-auto w-full max-w-[360px]"
      />
      <figcaption className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-[10px] text-muted">
        <span>
          Фото: wger.de · {photo.author} · {photo.license}
        </span>
        <a
          href={photo.licenseUrl || photo.source}
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-cyan underline underline-offset-2"
        >
          Лицензия
        </a>
      </figcaption>
    </figure>
  );
}
