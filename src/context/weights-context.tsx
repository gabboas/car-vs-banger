/**
 * How much the user cares about each of the six categories. It changes the OVERALL score
 * (the best pick); categories set to Off are also left out of the winners list.
 * Level 0 = ignore, 1 to 5 = how important. Everything starts at 3, so all six count equally.
 */

import { createContext, useContext, useState, type PropsWithChildren } from 'react';

import type { CategoryKey } from '@/constants/category-icons';

export const MAX_LEVEL = 5;
export const DEFAULT_LEVEL = 3;

export type Weights = Record<CategoryKey, number>;

export const EQUAL_WEIGHTS: Weights = {
  maintenance: DEFAULT_LEVEL,
  reliability: DEFAULT_LEVEL,
  power: DEFAULT_LEVEL,
  comfort: DEFAULT_LEVEL,
  storage: DEFAULT_LEVEL,
  economy: DEFAULT_LEVEL,
};

type WeightsState = {
  /** What the ranking uses: the chosen level, or 0 when the category is switched off. */
  weights: Weights;
  /** The last level 1 to 5 of each category, kept while it is switched off. */
  levels: Weights;
  enabled: Record<CategoryKey, boolean>;
  setLevel: (key: CategoryKey, level: number) => void;
  toggle: (key: CategoryKey) => void;
  reset: () => void;
  isDefault: boolean;
};

const ALL_ON: Record<CategoryKey, boolean> = {
  maintenance: true,
  reliability: true,
  power: true,
  comfort: true,
  storage: true,
  economy: true,
};

const WeightsContext = createContext<WeightsState | null>(null);

export function WeightsProvider({ children }: PropsWithChildren) {
  const [levels, setLevels] = useState<Weights>(EQUAL_WEIGHTS);
  const [enabled, setEnabled] = useState(ALL_ON);
  // Picking a level also switches the category back on.
  const setLevel = (key: CategoryKey, level: number) => {
    setLevels((l) => ({ ...l, [key]: level }));
    setEnabled((e) => ({ ...e, [key]: true }));
  };
  const toggle = (key: CategoryKey) => setEnabled((e) => ({ ...e, [key]: !e[key] }));
  const reset = () => {
    setLevels(EQUAL_WEIGHTS);
    setEnabled(ALL_ON);
  };
  const keys = Object.keys(levels) as CategoryKey[];
  const weights = Object.fromEntries(keys.map((k) => [k, enabled[k] ? levels[k] : 0])) as Weights;
  const isDefault = keys.every((k) => enabled[k] && levels[k] === DEFAULT_LEVEL);
  return (
    <WeightsContext.Provider value={{ weights, levels, enabled, setLevel, toggle, reset, isDefault }}>{children}</WeightsContext.Provider>
  );
}

export function useWeights() {
  const value = useContext(WeightsContext);
  if (!value) throw new Error('useWeights must be used inside <WeightsProvider>');
  return value;
}
