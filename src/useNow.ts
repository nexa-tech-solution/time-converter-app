import { useEffect, useState } from 'react';

/** The current time, rounded down to `step` ms; renders only when that changes. */
export function useNow(step: number): number {
  const read = () => Math.floor(Date.now() / step) * step;
  const [now, setNow] = useState(read);
  useEffect(() => {
    const id = setInterval(() => setNow(Math.floor(Date.now() / step) * step), 1000);
    return () => clearInterval(id);
  }, [step]);
  return now;
}
