import { useId } from 'react';
import type { VolumeBucket } from '@/features/store/selectors';

interface VolumeChartProps {
  buckets: VolumeBucket[];
}

export function VolumeChart({ buckets }: VolumeChartProps) {
  const rawId = useId();
  const gradientId = `volume-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const hasWeight = buckets.some((bucket) => bucket.tonnage > 0);
  const values = buckets.map((bucket) => (hasWeight ? bucket.tonnage : bucket.reps));
  const max = Math.max(1, ...values);

  const width = 320;
  const height = 132;
  const paddingX = 8;
  const baseline = 104;
  const chartHeight = 84;
  const gap = buckets.length > 1 ? 6 : 0;
  const barWidth =
    buckets.length > 0
      ? (width - paddingX * 2 - gap * (buckets.length - 1)) / buckets.length
      : width;

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        role="img"
        aria-label="График объёма"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#35E0D0" />
            <stop offset="100%" stopColor="#4E8CFF" stopOpacity="0.45" />
          </linearGradient>
        </defs>

        <line
          x1={paddingX}
          y1={baseline}
          x2={width - paddingX}
          y2={baseline}
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
        />

        {buckets.map((bucket, index) => {
          const value = values[index];
          const barHeight = value > 0 ? Math.max(4, (value / max) * chartHeight) : 0;
          const x = paddingX + index * (barWidth + gap);
          const y = baseline - barHeight;

          return (
            <g key={bucket.weekIndex}>
              {barHeight > 0 ? (
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  rx={Math.min(6, barWidth / 2)}
                  fill={`url(#${gradientId})`}
                />
              ) : (
                <rect
                  x={x}
                  y={baseline - 3}
                  width={barWidth}
                  height={3}
                  rx={1.5}
                  fill="rgba(255,255,255,0.08)"
                />
              )}
              {buckets.length <= 8 && barHeight > 0 ? (
                <text
                  x={x + barWidth / 2}
                  y={y - 4}
                  textAnchor="middle"
                  fontSize="7"
                  fill="#8B90B5"
                >
                  {hasWeight ? Math.round(value) : value}
                </text>
              ) : null}
              <text
                x={x + barWidth / 2}
                y={baseline + 13}
                textAnchor="middle"
                fontSize="8"
                fontWeight="600"
                fill="#8B90B5"
              >
                {bucket.weekIndex + 1}
              </text>
            </g>
          );
        })}

        <text x={paddingX} y={baseline + 26} fontSize="7" fill="#8B90B5">
          неделя
        </text>
        <text x={width - paddingX} y={baseline + 26} textAnchor="end" fontSize="7" fill="#8B90B5">
          {hasWeight ? 'тоннаж, кг' : 'повторы'}
        </text>
      </svg>
    </div>
  );
}
