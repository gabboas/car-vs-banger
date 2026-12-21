import { useEffect, useState, type PropsWithChildren } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from 'react-native';

import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Wraps a choice that is still missing. While `active`, it gently grows and shrinks (a pulse) and
// its tint colour flashes a little brighter, to call the user's eye. Stops when the choice is made.
// With "reduce motion" on, it skips the growing and keeps a steady tinted highlight.
export function AttentionPulse({ active, children }: PropsWithChildren<{ active: boolean }>) {
  const theme = useTheme();
  const [beat] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => {});
  }, []);

  useEffect(() => {
    if (!active || reduceMotion) {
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
  }, [active, reduceMotion, beat]);

  if (!active) return <View>{children}</View>;

  const scale = beat.interpolate({ inputRange: [0, 1], outputRange: [1, 1.03] });
  const glow = reduceMotion ? 0.14 : beat.interpolate({ inputRange: [0, 1], outputRange: [0.06, 0.24] });

  return (
    <Animated.View style={{ transform: [{ scale }], borderRadius: Radius.medium }}>
      <Animated.View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { backgroundColor: theme.tint, opacity: glow, borderRadius: Radius.medium }]}
      />
      {children}
    </Animated.View>
  );
}
