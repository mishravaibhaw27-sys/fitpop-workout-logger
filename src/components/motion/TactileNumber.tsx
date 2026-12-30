import { useEffect, useRef, useState } from 'react';

interface TactileNumberProps {
  value: string | number;
  className?: string;
}

/**
 * Crisp tabular-nums wrapper that softly rolls/pops (`translateY(4px) -> 0` + `scale(1.06 -> 1)`)
 * whenever `value` changes. Strictly GPU transform & opacity only.
 */
export function TactileNumber({ value, className = '' }: TactileNumberProps) {
  const prevRef = useRef<string | number>(value);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (prevRef.current !== value) {
      prevRef.current = value;
      setTick((t) => t + 1);
    }
  }, [value]);

  return (
    <span
      key={tick}
      className={`tabular-nums ${tick > 0 ? 'tactile-number-pop' : ''} ${className}`}
    >
      {value}
    </span>
  );
}
