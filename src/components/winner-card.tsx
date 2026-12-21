import { StyleSheet, View } from 'react-native';

import { detailsFor, type OfficialMap } from '@/components/row-details';
import { ThemedText } from '@/components/themed-text';
import { Brand, Radius, Spacing } from '@/constants/theme';
import { carName, type Car } from '@/data/cars';
import type { Country } from '@/data/countries';
import { midParts, rankCars } from '@/data/winner';

// Spotlight on the best pick of the comparison, with the reason and the runners-up.
export function WinnerCard({ cars, country, official }: { cars: Car[]; country: Country; official: OfficialMap }) {
  const inputs = cars.map((car) => {
    const d = detailsFor(car, official);
    return {
      id: car.id,
      name: carName(car),
      hp: d.hp,
      boot: d.boot.litres,
      l100: d.fuelUse.l100,
      reliability: d.reliability.score,
      comfort: d.comfort.score,
      partsCost: midParts(d.parts, country),
      generic: d.generic,
    };
  });
  const ranked = rankCars(inputs);
  const [winner, ...others] = ranked;
  const wins = ranked.categories.filter((c) => c.names.length < ranked.length);
  const guessed = inputs.filter((i) => i.generic).length;

  return (
    <View style={styles.card} accessibilityRole="summary">
      <ThemedText type="caption" style={styles.kicker}>
        ★ BEST PICK
      </ThemedText>
      <ThemedText type="heading" style={styles.name}>
        {winner.name}
      </ThemedText>
      <ThemedText type="small" style={styles.light}>
        Overall {winner.overall.toFixed(1)} / 10
        {winner.bestAt.length > 0 ? ` · ${winner.bestAt.join(', ')}` : ''}
      </ThemedText>
      {others.map((o) => (
        <ThemedText key={o.id} type="caption" style={styles.light}>
          {o.name}: {o.overall.toFixed(1)} / 10
        </ThemedText>
      ))}
      {wins.length > 0 && (
        <View style={styles.wins}>
          <ThemedText type="caption" style={styles.kicker}>
            WINNER OF EACH CATEGORY
          </ThemedText>
          {wins.map((c) => (
            <ThemedText key={c.label} type="caption" style={styles.light}>
              {c.label}: {c.names.join(' / ')} ({c.value})
            </ThemedText>
          ))}
        </View>
      )}
      <ThemedText type="caption" style={styles.dim}>
        How it is worked out: reliability, comfort, power, cheap parts, boot space and fuel economy count equally, each scaled to 10, and the overall is their average. No single category decides it. Your own needs
        may differ, so read the details below.
        {guessed > 0 ? ` ${guessed} car(s) only have brand-based estimates, so treat this pick as a rough guide.` : ''}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Brand.primary,
    borderRadius: Radius.medium,
    borderWidth: 2,
    borderColor: Brand.accent,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  kicker: { color: Brand.accent, fontWeight: '700', letterSpacing: 1 },
  name: { color: Brand.onPrimary },
  light: { color: Brand.onPrimary },
  wins: { marginTop: Spacing.two, gap: 2 },
  dim: { color: Brand.onPrimaryDim, marginTop: Spacing.one },
});
