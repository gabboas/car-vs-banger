import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

// Every row settles this many milliseconds after the previous one.
const FIRST_MS = 1200;
const STEP_MS = 550;

/**
 * Slot-machine suspense. Whenever `key` changes (a different set of cars), the result rows
 * "spin" and then settle one by one. Returns how many rows have settled so far (0 to rows),
 * plus `done` once everything is revealed. Skipped when the phone asks for reduced motion.
 */
export function useSuspense(key: string | null, rows: number) {
  const [state, setState] = useState({ key: null as string | null, settled: rows });

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) return setState({ key, settled: rows });
      for (let i = 1; i <= rows; i++) {
        timers.push(setTimeout(() => setState({ key, settled: i }), FIRST_MS + (i - 1) * STEP_MS));
      }
    });
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [key, rows]);

  // Before the effect runs for a new key, treat it as "just started".
  const settled = state.key === key ? state.settled : 0;
  return { settled, done: settled >= rows };
}
