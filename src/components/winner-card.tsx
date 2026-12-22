import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ImportanceSliders } from '@/components/importance-sliders';
import { PixelSprite } from '@/components/pixel-sprite';
import { detailsFor, type OfficialMap } from '@/components/row-details';
import { ThemedText } from '@/components/themed-text';
import { CATEGORY_ICONS, categoryPalette } from '@/constants/category-icons';
import { Brand, Radius, Spacing } from '@/constants/theme';
import { useWeights } from '@/context/weights-context';
import { carName, type Car } from '@/data/cars';
import type { Country } from '@/data/countries';
import { midParts, rankCars } from '@/data/winner';
import { useCategoryColors, useTheme } from '@/hooks/use-theme';

// Short name for the lists ("Corolla 1.8"). Falls back to the full name when two cars would look the same.
function shortNames(cars: Car[]): Record<string, string> {
  const short = cars.map((c) => `${c.model}${c.litres ? ` ${c.litres.toFixed(1)}` : ''}`);
  const clash = new Set(short).size < short.length;
  return Object.fromEntries(cars.map((c, i) => [c.id, clash ? carName(c) : short[i]]));
}

/*
 * Spotlight on the best pick of the comparison. A normal card (white, or dark in dark mode)
 * with a thin amber bar on top and one loud amber score badge, so it fits the rest of the app.
 * Below: everyone's overall score as bars, then who won each category, then the method (tap to open).
 */
export function WinnerCard({ cars, country, official }: { cars: Car[]; country: Country; official: OfficialMap }) {
  const theme = useTheme();
  const catColors = useCategoryColors();
  const [showHow, setShowHow] = useState(false);
  const [showMatters, setShowMatters] = useState(false);
  const { weights, isDefault } = useWeights();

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
  const ranked = rankCars(inputs, country.currency, weights);
  const [winner] = ranked;
  const names = shortNames(cars);
  // Only categories the user has not switched off. A tie between every car stays in the list, shown as "All tie".
  const active = ranked.categories.filter((c) => weights[c.key] > 0);
  const allTie = (ids: string[]) => ids.length === ranked.length;
  const winnerWon = active.filter((c) => c.ids.includes(winner.id) && !allTie(c.ids));
  const guessed = inputs.filter((i) => i.generic).length;

  return (
    <View
      style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
      accessibilityRole="summary"
      accessibilityLabel={`Best pick: ${winner.name}, overall ${winner.overall.toFixed(1)} out of 10`}>
      <View style={styles.topBar} />

      {/* Winner and the big score badge */}
      <View style={styles.header}>
        <View style={styles.headerText}>
          <ThemedText type="caption" style={[styles.kicker, { color: theme.tint }]}>
            ★ BEST PICK
          </ThemedText>
          <ThemedText type="heading">{winner.name}</ThemedText>
          {winnerWon.length > 0 && (
            <View style={styles.wonRow}>
              <ThemedText type="caption" themeColor="textSecondary">
                Wins {winnerWon.length} of {active.length}
              </ThemedText>
              {winnerWon.map((c) => (
                <PixelSprite key={c.key} sprite={CATEGORY_ICONS[c.key]} palette={categoryPalette(catColors[c.key], theme.card)} px={1} />
              ))}
            </View>
          )}
        </View>
        <View style={styles.badge}>
          <ThemedText style={styles.badgeScore}>{winner.overall.toFixed(1)}</ThemedText>
          <ThemedText type="caption" style={styles.badgeOutOf}>
            / 10
          </ThemedText>
        </View>
      </View>

      {/* Everyone's overall score as a bar */}
      <View style={[styles.section, { borderTopColor: theme.border }]}>
        <ThemedText type="caption" themeColor="textSecondary" style={styles.sectionTitle}>
          OVERALL SCORE
        </ThemedText>
        {ranked.map((r) => (
          <View key={r.id} style={styles.scoreRow}>
            <ThemedText type="small" themeColor={r.id === winner.id ? 'text' : 'textSecondary'} style={styles.scoreName} numberOfLines={1}>
              {names[r.id]}
            </ThemedText>
            <View style={[styles.track, { backgroundColor: theme.backgroundElement }]}>
              <View
                style={[
                  styles.fill,
                  { width: `${Math.max(0, Math.min(10, r.overall)) * 10}%`, backgroundColor: r.id === winner.id ? theme.tint : theme.textSecondary },
                ]}
              />
            </View>
            <ThemedText type="smallBold" style={styles.scoreValue}>
              {r.overall.toFixed(1)}
            </ThemedText>
          </View>
        ))}
      </View>

      <View style={[styles.section, { borderTopColor: theme.border }]}>
        <Pressable
          onPress={() => setShowMatters((v) => !v)}
          accessibilityRole="button"
          accessibilityState={{ expanded: showMatters }}
          style={styles.howButton}>
          <ThemedText type="small" style={{ color: theme.tint, fontWeight: '600' }}>
            What matters most to you?{isDefault ? '' : ' (changed)'} {showMatters ? '▴' : '▾'}
          </ThemedText>
        </Pressable>
        {showMatters && (
          <>
            {/* Live scores, so you can watch them change while tapping the buttons below */}
            <ThemedText type="smallBold" accessibilityLiveRegion="polite">
              Overall now: {ranked.map((r) => `${names[r.id]} ${r.overall.toFixed(1)}`).join(' · ')}
            </ThemedText>
            <ImportanceSliders />
          </>
        )}
      </View>

      {/* Who won each category, in the same order and colours as the table */}
      {active.length === 0 && (
        <View style={[styles.section, { borderTopColor: theme.border }]}>
          <ThemedText type="small" themeColor="textSecondary">
            All categories are switched off, so there are no category winners. Open “What matters most to you?” and switch one on.
          </ThemedText>
        </View>
      )}
      {active.length > 0 && (
        <View style={[styles.section, { borderTopColor: theme.border }]}>
          <ThemedText type="caption" themeColor="textSecondary" style={styles.sectionTitle}>
            CATEGORY WINNERS
          </ThemedText>
          {active.map((c) => (
            <View key={c.key} style={styles.catRow}>
              <PixelSprite sprite={CATEGORY_ICONS[c.key]} palette={categoryPalette(catColors[c.key], theme.card)} px={1} />
              <ThemedText type="caption" themeColor="textSecondary" style={styles.catLabel} numberOfLines={1}>
                {c.label}
              </ThemedText>
              <ThemedText type="smallBold" style={styles.catName} numberOfLines={1}>
                {allTie(c.ids) ? 'All tie' : c.ids.map((id) => names[id]).join(', ')}
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary" style={styles.catValue} numberOfLines={1}>
                {c.value}
              </ThemedText>
            </View>
          ))}
        </View>
      )}

      {guessed > 0 && (
        <View style={styles.warning}>
          <View style={styles.dot} />
          <ThemedText type="caption" themeColor="textSecondary" style={styles.flex}>
            {guessed} car(s) only have brand-based estimates, so treat this pick as a rough guide.
          </ThemedText>
        </View>
      )}

      <Pressable
        onPress={() => setShowHow((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded: showHow }}
        style={styles.howButton}>
        <ThemedText type="small" style={{ color: theme.tint, fontWeight: '600' }}>
          How is this worked out? {showHow ? '▴' : '▾'}
        </ThemedText>
      </Pressable>
      {showHow && (
        <ThemedText type="caption" themeColor="textSecondary">
          Reliability, comfort, power, cheap parts, boot space and fuel economy are each scaled to 10, and the overall is their
          average. At first they count equally. If you change “What matters most to you?”, each one is multiplied by the importance you
          gave it (switched off = ignored) before averaging. Categories switched off are also left out of the winners list. Read the details below too.
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.large,
    borderWidth: 1,
    overflow: 'hidden',
    padding: Spacing.three,
    paddingTop: Spacing.three + 4,
    gap: Spacing.two,
  },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, height: 4, backgroundColor: Brand.accent },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  headerText: { flex: 1, gap: Spacing.half },
  kicker: { fontWeight: '700', letterSpacing: 1 },
  wonRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, flexWrap: 'wrap', marginTop: Spacing.one },
  badge: {
    width: 64,
    height: 64,
    borderRadius: Radius.medium,
    backgroundColor: Brand.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeScore: { color: Brand.onAccent, fontSize: 24, lineHeight: 28, fontWeight: '800' },
  badgeOutOf: { color: Brand.onAccent, fontWeight: '600' },
  section: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: Spacing.two, gap: Spacing.one },
  sectionTitle: { fontWeight: '700', letterSpacing: 1 },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, minHeight: 24 },
  scoreName: { width: 96 },
  track: { flex: 1, height: 8, borderRadius: Radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: Radius.pill },
  scoreValue: { width: 32, textAlign: 'right' },
  catRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, minHeight: 28 },
  catLabel: { width: 92 },
  catName: { flex: 1 },
  catValue: { flexShrink: 0, textAlign: 'right' },
  warning: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Brand.accent },
  flex: { flex: 1 },
  howButton: { minHeight: 44, justifyContent: 'center' },
});
