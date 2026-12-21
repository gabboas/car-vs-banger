import { Pressable, StyleSheet, View } from 'react-native';

import { PixelSprite } from '@/components/pixel-sprite';
import { ThemedText } from '@/components/themed-text';
import { CATEGORY_ICONS, categoryPalette, type CategoryKey } from '@/constants/category-icons';
import { Radius, Spacing } from '@/constants/theme';
import { MAX_LEVEL, useWeights } from '@/context/weights-context';
import { useCategoryColors, useTheme } from '@/hooks/use-theme';

const ROWS: { key: CategoryKey; label: string }[] = [
  { key: 'maintenance', label: 'Cheap parts' },
  { key: 'reliability', label: 'Reliability' },
  { key: 'power', label: 'Power' },
  { key: 'comfort', label: 'Comfort' },
  { key: 'storage', label: 'Boot space' },
  { key: 'economy', label: 'Fuel economy' },
];

const WORDS = ['Ignored', 'Barely', 'A little', 'Normal', 'Important', 'Very important'];

// One row of tappable steps per category: "Off", then 1 to 5. Steps up to the chosen level are filled.
// (Plain buttons instead of a slider: they work the same on web, Android and with a screen reader, and need no extra package.)
export function ImportanceSliders() {
  const theme = useTheme();
  const catColors = useCategoryColors();
  const { weights, setLevel, reset, isDefault } = useWeights();

  return (
    <View style={styles.wrap}>
      <ThemedText type="caption" themeColor="textSecondary">
        Tap a step to say how much each thing matters to you. The overall score updates. Categories set to Off are left out of the winners too.
      </ThemedText>
      {ROWS.map(({ key, label }) => {
        const level = weights[key];
        return (
          <View key={key} style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={`${label} importance`}>
            <View style={styles.rowTop}>
              <PixelSprite sprite={CATEGORY_ICONS[key]} palette={categoryPalette(catColors[key], theme.card)} px={1} />
              <ThemedText type="smallBold" style={styles.flex}>
                {label}
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                {WORDS[level]}
              </ThemedText>
            </View>
            <View style={styles.steps}>
              {Array.from({ length: MAX_LEVEL + 1 }, (_, n) => {
                const filled = n > 0 && n <= level;
                const selected = n === level;
                // A chosen "Off" gets a solid dark fill so it is easy to spot (the numbers use the tint colour).
                const offSelected = n === 0 && selected;
                return (
                  <Pressable
                    key={n}
                    onPress={() => setLevel(key, n)}
                    accessibilityRole="radio"
                    accessibilityLabel={`${label}: ${WORDS[n]}`}
                    accessibilityState={{ selected }}
                    style={[
                      styles.step,
                      {
                        borderColor: selected ? theme.tint : theme.border,
                        backgroundColor: offSelected ? theme.text : filled ? theme.tint : 'transparent',
                        borderWidth: selected ? 2 : 1,
                      },
                    ]}>
                    <ThemedText type="caption" style={{ color: offSelected ? theme.background : filled ? theme.onTint : theme.text }}>
                      {n === 0 ? 'Off' : n}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      })}
      {!isDefault && (
        <Pressable onPress={reset} accessibilityRole="button" style={styles.reset}>
          <ThemedText type="small" style={{ color: theme.tint, fontWeight: '600' }}>
            Reset: everything counts equally
          </ThemedText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.two },
  row: { gap: Spacing.one },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  flex: { flex: 1 },
  steps: { flexDirection: 'row', gap: Spacing.one },
  step: { flex: 1, minHeight: 44, borderRadius: Radius.small, alignItems: 'center', justifyContent: 'center' },
  reset: { minHeight: 44, justifyContent: 'center' },
});
