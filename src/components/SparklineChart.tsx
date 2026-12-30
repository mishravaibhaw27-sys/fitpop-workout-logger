interface DataPoint {
  label: string;
  value: number;
}

interface SparklineProps {
  points: DataPoint[];
  color: string;
  secondary?: string;
  height?: number;
  width?: number;
  full?: boolean;
  unit?: string;
}

export function SparklineChart({
  points,
  color,
  secondary,
  height = 38,
  width = 110,
  full = false,
  unit = 'kg',
}: SparklineProps) {
  if (points.length === 0) {
    return (
      <div
        className="flex items-center justify-center text-[11px] font-semibold"
        style={{ height, color: 'var(--text-muted)' }}
      >
        No trend yet
      </div>
    );
  }

  const padX = full ? 26 : 5;
  const padY = full ? 20 : 6;
  const vbW = full ? 320 : width;
  const vbH = full ? 150 : height;
  const innerW = vbW - padX * 2;
  const innerH = vbH - padY * 2;

  const vals = points.map((p) => p.value);
  const minVal = Math.min(...vals);
  const maxVal = Math.max(...vals);
  const span = maxVal - minVal || 1;

  const coords = points.map((p, idx) => {
    const x = points.length === 1 ? vbW / 2 : padX + (idx / (points.length - 1)) * innerW;
    const y = padY + innerH - ((p.value - minVal) / span) * innerH;
    return { x, y, ...p };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(vbH - padY).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(vbH - padY).toFixed(1)} Z`
      : '';

  const gradId = `spark-${color.replace('#', '')}-${full ? 'f' : 'm'}`;

  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      className={full ? 'w-full h-[150px] overflow-visible' : 'w-full h-full overflow-visible'}
      style={full ? undefined : { maxWidth: width, height }}
      aria-label="Weight progression chart"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={full ? 0.28 : 0.22} />
          <stop offset="100%" stopColor={secondary ?? color} stopOpacity="0" />
        </linearGradient>
      </defs>

      {full && (
        <>
          <line x1={padX} y1={padY} x2={vbW - padX} y2={padY} stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 3" />
          <line x1={padX} y1={vbH - padY} x2={vbW - padX} y2={vbH - padY} stroke="currentColor" strokeOpacity="0.1" />
          <text x={2} y={padY + 4} fontSize="11" fill="currentColor" opacity="0.68" fontWeight="700">
            {maxVal}
          </text>
          <text x={2} y={vbH - padY + 3} fontSize="11" fill="currentColor" opacity="0.68" fontWeight="700">
            {minVal}
          </text>
        </>
      )}

      {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}

      {coords.length > 1 && (
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth={full ? 3 : 2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {coords.map((c, idx) => {
        const isLast = idx === coords.length - 1;
        return (
          <g key={`${c.label}-${idx}`}>
            <circle
              cx={c.x}
              cy={c.y}
              r={full ? (isLast ? 5.5 : 3.5) : isLast ? 3.5 : 0}
              fill={isLast ? color : '#FFFFFF'}
              stroke={color}
              strokeWidth={full ? 2.2 : 1.5}
            />
            {full && (idx === 0 || isLast || coords.length <= 5) && (
              <text
                x={c.x}
                y={vbH - 3}
                fontSize="11"
                textAnchor="middle"
                fill="currentColor"
                opacity="0.72"
                fontWeight="600"
              >
                {c.label}
              </text>
            )}
            {full && isLast && (
              <text
                x={Math.min(vbW - 22, Math.max(22, c.x))}
                y={Math.max(11, c.y - 10)}
                fontSize="11.5"
                textAnchor="middle"
                fill={color}
                fontWeight="800"
              >
                {c.value} {unit}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
