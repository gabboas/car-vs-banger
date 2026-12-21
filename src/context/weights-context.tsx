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
  weights: Weights;
  setLevel: (key: CategoryKey, level: number) => void;
  reset: () => void;
  isDefault: boolean;
};

const WeightsContext = createContext<WeightsState | null>(null);

export function WeightsProvider({ children }: PropsWithChildren) {
  const [weights, setWeights] = useState<Weights>(EQUAL_WEIGHTS);
  const setLevel = (key: CategoryKey, level: number) => setWeights((w) => ({ ...w, [key]: level }));
  const reset = () => setWeights(EQUAL_WEIGHTS);
  const isDefault = (Object.keys(weights) as CategoryKey[]).every((k) => weights[k] === DEFAULT_LEVEL);
  return <WeightsContext.Provider value={{ weights, setLevel, reset, isDefault }}>{children}</WeightsContext.Provider>;
}

export function useWeights() {
  const value = useContext(WeightsContext);
  if (!value) throw new Error('useWeights must be used inside <WeightsProvider>');
  return value;
}
