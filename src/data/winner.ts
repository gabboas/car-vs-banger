import type { CategoryKey } from '@/constants/category-icons';
import type { Country } from '@/data/countries';
import { EQUAL_WEIGHTS, type Weights } from '@/context/weights-context';

/**
 * Picks the best car of the comparison.
 *
 * Method (shown to the user): six things count equally, each scaled 0 to 10.
 *   - Reliability: the score out of 10.
 *   - Comfort: the score out of 10.
 *   - Power: hp compared with the most powerful car (most = 10).
 *   - Running cost: the 5-part parts total compared with the cheapest car (cheapest = 10).
 *   - Boot space: litres compared with the biggest boot (biggest = 10).
 *   - Fuel economy: litres per 100 km compared with the thriftiest car (thriftiest or electric = 10).
 * The overall score is the average of the six. By default they count equally; the user can give each
 * a level from 0 (ignore) to 5, and then the overall is a weighted average (level x score, divided by the total levels).
 */

export type WinnerInput = {
  id: string;
  name: string;
  hp: number | null;
  reliability: number;
  comfort: number;
  boot: number; // boot space in litres
  l100: number; // fuel use in L/100 km, 0 = electric
  partsCost: number; // total of the 5 parts, mid-point, in one currency
  generic: boolean; // true when we have no data about this exact car
};

export type Ranked = WinnerInput & { overall: number; bestAt: string[] };

// Who is best in each category (ties list every car). Shown under the best pick.
export type CategoryWinner = { key: CategoryKey; label: string; ids: string[]; names: string[]; value: string };


export type RankedList = Ranked[] & { categories: CategoryWinner[] };

// currency: the symbol put before the parts price (from the user's country).
export function rankCars(cars: WinnerInput[], currency = '€', weights: Weights = EQUAL_WEIGHTS): RankedList {
  const maxHp = Math.max(...cars.map((c) => c.hp ?? 0), 1);
  const maxBoot = Math.max(...cars.map((c) => c.boot), 1);
  const fuels = cars.map((c) => c.l100).filter((v) => v > 0);
  const minFuel = fuels.length ? Math.min(...fuels) : 1;
  const costs = cars.map((c) => c.partsCost).filter((c) => c > 0);
  const minCost = costs.length ? Math.min(...costs) : 1;

  const scored = cars.map((c) => {
    const power = c.hp ? (c.hp / maxHp) * 10 : 5;
    const cost = c.partsCost > 0 ? (minCost / c.partsCost) * 10 : 5;
    const economy = c.l100 === 0 ? 10 : (minFuel / c.l100) * 10;
    const storage = (c.boot / maxBoot) * 10;
    const parts = [
      [weights.reliability, c.reliability],
      [weights.comfort, c.comfort],
      [weights.power, power],
      [weights.maintenance, cost],
      [weights.storage, storage],
      [weights.economy, economy],
    ];
    const total = parts.reduce((t, [w]) => t + w, 0);
    // Everything switched off: fall back to an equal average so the page still shows something.
    const overall = total > 0 ? parts.reduce((t, [w, s]) => t + w * s, 0) / total : parts.reduce((t, [, s]) => t + s, 0) / 6;
    return { ...c, overall, power, cost, storage, economy };
  });

  const best = (key: 'reliability' | 'comfort' | 'power' | 'cost' | 'storage' | 'economy') => {
    const top = Math.max(...scored.map((s) => s[key]));
    return scored.filter((s) => s[key] === top).map((s) => s.id);
  };
  const wins: [string, string[]][] = [
    ['Most reliable', best('reliability')],
    ['Most comfortable', best('comfort')],
    ['Most powerful', best('power')],
    ['Cheapest parts', best('cost')],
    ['Biggest boot', best('storage')],
    ['Best fuel economy', best('economy')],
  ];

  // Same order as the comparison table.
  type Scored = (typeof scored)[number];
  const order: { key: CategoryKey; label: string; score: 'reliability' | 'comfort' | 'power' | 'cost' | 'storage' | 'economy'; value: (c: Scored) => string }[] = [
    { key: 'maintenance', label: 'Parts cost', score: 'cost', value: (c) => `about ${currency}${Math.round(c.partsCost)}` },
    { key: 'reliability', label: 'Reliability', score: 'reliability', value: (c) => `${c.reliability} / 10` },
    { key: 'power', label: 'Power', score: 'power', value: (c) => (c.hp ? `${c.hp} hp` : '? hp') },
    { key: 'comfort', label: 'Comfort', score: 'comfort', value: (c) => `${c.comfort} / 10` },
    { key: 'storage', label: 'Boot space', score: 'storage', value: (c) => `${c.boot} L` },
    { key: 'economy', label: 'Fuel economy', score: 'economy', value: (c) => (c.l100 === 0 ? 'electric' : `${c.l100.toFixed(1)} L/100km`) },
  ];
  const categories: CategoryWinner[] = order.map(({ key, label, score, value }) => {
    const top = Math.max(...scored.map((s) => s[score]));
    const w = scored.filter((s) => s[score] === top);
    return { key, label, ids: w.map((s) => s.id), names: w.map((s) => s.name), value: value(w[0]) };
  });
  const ranked = scored
    .map((s) => ({
      id: s.id, name: s.name, hp: s.hp, reliability: s.reliability, comfort: s.comfort,
      boot: s.boot, l100: s.l100, partsCost: s.partsCost, generic: s.generic, overall: s.overall,
      bestAt: wins.filter(([, ids]) => ids.includes(s.id) && ids.length < scored.length).map(([label]) => label),
    }))
    .sort((a, b) => b.overall - a.overall);
  return Object.assign(ranked, { categories });
}

export function midParts(parts: [string, [number, number]][], country: Country) {
  const total = parts.reduce((t, [, r]) => t + (r[0] + r[1]) / 2, 0);
  return total * country.rate;
}
