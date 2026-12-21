import { useEffect, useState, type PropsWithChildren } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Wraps a choice that is still missing. While `active`, it gently grows and shrinks (a pulse) and
// its tint colour flashes a little brighter, to call the user's eye. Stops when the choice is made.
// `pulsing={false}` keeps only a calm steady tint, so one car shows one pulsing prompt at a time.
// With "reduce motion" on, it skips the growing and keeps a steady tinted highlight.
export function AttentionPulse({ active, pulsing = true, children }: PropsWithChildren<{ active: boolean; pulsing?: boolean }>) {
  const theme = useTheme();
  const [beat] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => {});
  }, []);

  useEffect(() => {
    if (!active || !pulsing || reduceMotion) {
      beat.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(beat, { toValue: 1, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(beat, { toValue: 0, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, pulsing, reduceMotion, beat]);

  if (!active) return <View>{children}</View>;

  const scale = beat.interpolate({ inputRange: [0, 1], outputRange: [1, 1.02] });
  const glow = reduceMotion ? 0.14 : !pulsing ? 0.08 : beat.interpolate({ inputRange: [0, 1], outputRange: [0.06, 0.24] });

  return (
    <Animated.View style={{ transform: [{ scale }], borderRadius: Radius.large, paddingHorizontal: Spacing.two, paddingVertical: Spacing.one, marginVertical: -Spacing.one }}>
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: theme.tint, opacity: glow, borderRadius: Radius.large }]}
      />
      {children}
    </Animated.View>
  );
}
