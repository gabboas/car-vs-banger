/**
 * Fuel use in litres per 100 km (lower is better). 0 means electric (no fuel).
 * Real figure: the official RDW combined figure when we have it.
 * Otherwise a rough guess from fuel type and body size, labelled as a guess on screen.
 */
export type FuelUse = { l100: number; estimated: boolean };

const BY_BODY: Record<string, number> = { Hatchback: 6.0, Saloon: 6.5, Estate: 6.6, SUV: 7.4 };

export function estimateFuel(fuel?: string, body?: string): FuelUse {
  if (fuel === 'Electric') return { l100: 0, estimated: true };
  const base = (body && BY_BODY[body]) || 6.4;
  const k = fuel === 'Hybrid' ? 0.7 : fuel === 'Diesel' ? 0.85 : 1;
  return { l100: Math.round(base * k * 10) / 10, estimated: true };
}

export function fuelText(f: FuelUse) {
  return f.l100 === 0 ? 'Electric' : `${f.l100.toFixed(1)} L/100km`;
}
