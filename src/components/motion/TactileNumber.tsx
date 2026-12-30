interface TactileNumberProps {
  value: string | number;
  className?: string;
}

/**
 * Lightweight zero-remount tabular-nums span (no roll/pop key remount animations).
 */
export function TactileNumber({ value, className = '' }: TactileNumberProps) {
  return <span className={`tabular-nums ${className}`}>{value}</span>;
}
