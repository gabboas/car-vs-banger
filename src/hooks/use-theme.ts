/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { CategoryColors, Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function useTheme() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? 'dark' : 'light';

  return Colors[theme];
}

// The six category colours for the current light/dark mode.
export function useCategoryColors() {
  const scheme = useColorScheme();
  return CategoryColors[scheme === 'dark' ? 'dark' : 'light'];
}
