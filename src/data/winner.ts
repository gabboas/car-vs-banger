import type { Country } from '@/data/countries';

/**
 * Picks the best car of the comparison.
 *
 * Method (shown to the user): five things count equally, each scaled 0 to 10.
 *   - Reliability: the score out of 10.
 *   - Comfort: the score out of 10.
 *   - Power: hp compared with the most powerful car (most = 10).
 *   - Running cost: the 5-part parts total compared with the cheapest car (cheapest = 10).
 *   - Boot space: litres compared with the biggest boot (biggest = 10).
 * The overall score is the average of the five.
 */

export type WinnerInput = {
  id: string;
  name: string;
  hp: number | null;
  reliability: number;
  comfort: number;
  boot: number; // boot space in litres
  partsCost: number; // total of the 5 parts, mid-point, in one currency
  generic: boolean; // true when we have no data about this exact car
};

export type Ranked = WinnerInput & { overall: number; bestAt: string[] };

// Who is best in each category (ties list every car). Shown under the best pick.
export type CategoryWinner = { label: string; names: string[]; value: string };


export type RankedList = Ranked[] & { categories: CategoryWinner[] };

export function rankCars(cars: WinnerInput[]): RankedList {
  const maxHp = Math.max(...cars.map((c) => c.hp ?? 0), 1);
  const maxBoot = Math.max(...cars.map((c) => c.boot), 1);
  const costs = cars.map((c) => c.partsCost).filter((c) => c > 0);
  const minCost = costs.length ? Math.min(...costs) : 1;

  const scored = cars.map((c) => {
    const power = c.hp ? (c.hp / maxHp) * 10 : 5;
    const cost = c.partsCost > 0 ? (minCost / c.partsCost) * 10 : 5;
    const storage = (c.boot / maxBoot) * 10;
    return { ...c, overall: (c.reliability + c.comfort + power + cost + storage) / 5, power, cost, storage };
  });

  const best = (key: 'reliability' | 'comfort' | 'power' | 'cost' | 'storage') => {
    const top = Math.max(...scored.map((s) => s[key]));
    return scored.filter((s) => s[key] === top).map((s) => s.id);
  };
  const wins: [string, string[]][] = [
    ['Most reliable', best('reliability')],
    ['Most comfortable', best('comfort')],
    ['Most powerful', best('power')],
    ['Cheapest parts', best('cost')],
    ['Biggest boot', best('storage')],
  ];

  const categories: CategoryWinner[] = [
    { label: 'Reliability', key: 'reliability', value: (c: (typeof scored)[number]) => `${c.reliability} / 10` },
    { label: 'Comfort', key: 'comfort', value: (c: (typeof scored)[number]) => `${c.comfort} / 10` },
    { label: 'Power', key: 'power', value: (c: (typeof scored)[number]) => (c.hp ? `${c.hp} hp` : '? hp') },
    { label: 'Cheapest parts', key: 'cost', value: (c: (typeof scored)[number]) => `about ${Math.round(c.partsCost)}` },
    { label: 'Boot space', key: 'storage', value: (c: (typeof scored)[number]) => `${c.boot} L` },
  ].map(({ label, key, value }) => {
    const top = Math.max(...scored.map((s) => s[key as 'reliability']));
    const w = scored.filter((s) => s[key as 'reliability'] === top);
    return { label, names: w.map((s) => s.name), value: value(w[0]) };
  });
  const ranked = scored
    .map((s) => ({
      id: s.id, name: s.name, hp: s.hp, reliability: s.reliability, comfort: s.comfort,
      boot: s.boot, partsCost: s.partsCost, generic: s.generic, overall: s.overall,
      bestAt: wins.filter(([, ids]) => ids.includes(s.id) && ids.length < scored.length).map(([label]) => label),
    }))
    .sort((a, b) => b.overall - a.overall);
  return Object.assign(ranked, { categories });
}

export function midParts(parts: [string, [number, number]][], country: Country) {
  const total = parts.reduce((t, [, r]) => t + (r[0] + r[1]) / 2, 0);
  return total * country.rate;
}
