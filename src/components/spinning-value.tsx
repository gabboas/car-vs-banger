import { useEffect, useState } from 'react';
import type { StyleProp, TextStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';

// Replaces every digit of `text` with a random one, so the width stays the same while it "spins".
function scramble(text: string) {
  return text.replace(/\d/g, () => String(Math.floor(Math.random() * 10)));
}

/** Shows `text` once `settled`; until then the digits flicker like a jackpot machine. */
export function SpinningValue({ text, settled, style }: { text: string; settled: boolean; style?: StyleProp<TextStyle> }) {
  const [shown, setShown] = useState(() => scramble(text));

  useEffect(() => {
    if (settled) return;
    const id = setInterval(() => setShown(scramble(text)), 70);
    return () => clearInterval(id);
  }, [settled, text]);

  return (
    <ThemedText type="small" style={style} accessibilityLabel={settled ? text : 'Calculating'}>
      {settled ? text : shown}
    </ThemedText>
  );
}
