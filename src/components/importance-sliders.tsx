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

const WORDS = ['Off', 'Barely', 'A little', 'Normal', 'Important', 'Very important'];

// One row per category: an on/off switch, then tappable steps 1 to 5. Steps up to the chosen level are filled.
// (Plain buttons instead of a slider: they work the same on web, Android and with a screen reader, and need no extra package.)
export function ImportanceSliders() {
  const theme = useTheme();
  const catColors = useCategoryColors();
  const { levels, enabled, setLevel, toggle, reset, isDefault } = useWeights();

  return (
    <View style={styles.wrap}>
      <ThemedText type="caption" themeColor="textSecondary">
        Tap a step to say how much each thing matters to you. The overall score updates. Switch a category off to ignore it. It also leaves the winners list, and keeps its level for when you switch it back on.
      </ThemedText>
      {ROWS.map(({ key, label }) => {
        const level = levels[key];
        const on = enabled[key];
        return (
          <View key={key} style={styles.row} accessibilityRole="radiogroup" accessibilityLabel={`${label} importance`}>
            <View style={styles.rowTop}>
              <PixelSprite sprite={CATEGORY_ICONS[key]} palette={categoryPalette(catColors[key], theme.card)} px={1} />
              <ThemedText type="smallBold" style={styles.flex}>
                {label}
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                {on ? WORDS[level] : 'Off'}
              </ThemedText>
              <Pressable
                onPress={() => toggle(key)}
                accessibilityRole="switch"
                accessibilityLabel={`${label} on or off`}
                accessibilityState={{ checked: on }}
                aria-checked={on}
                hitSlop={8}
                style={[styles.toggle, { backgroundColor: on ? theme.tint : theme.border }]}>
                <View style={[styles.knob, { backgroundColor: on ? theme.onTint : theme.textSecondary, alignSelf: on ? 'flex-end' : 'flex-start' }]} />
              </Pressable>
            </View>
            <View style={[styles.steps, !on && styles.dim]}>
              {Array.from({ length: MAX_LEVEL }, (_, i) => {
                const n = i + 1;
                const filled = on && n <= level;
                const selected = on && n === level;
                return (
                  <Pressable
                    key={n}
                    onPress={() => setLevel(key, n)}
                    accessibilityRole="radio"
                    accessibilityLabel={`${label}: ${WORDS[n]}`}
                    accessibilityState={{ selected }}
                    aria-checked={selected}
                    style={[
                      styles.step,
                      {
                        borderColor: selected ? theme.tint : theme.border,
                        backgroundColor: filled ? theme.tint : 'transparent',
                        borderWidth: selected ? 2 : 1,
                      },
                    ]}>
                    <ThemedText type="caption" style={{ color: filled ? theme.onTint : theme.text }}>
                      {n}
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
  dim: { opacity: 0.45 },
  toggle: { width: 48, height: 28, borderRadius: 14, padding: 3, justifyContent: 'center' },
  knob: { width: 22, height: 22, borderRadius: 11 },
  reset: { minHeight: 44, justifyContent: 'center' },
});
