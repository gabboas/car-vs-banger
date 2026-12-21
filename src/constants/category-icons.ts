import type { Palette, Sprite } from '@/constants/arcade-art';

/*
 * Small pixel icons for the six comparison categories, in the same arcade
 * style as the logo. One letter = one pixel: x = main colour, y = accent
 * colour, "." = empty. Drawn by hand, drawn with PixelSprite.
 */
export type CategoryKey = 'maintenance' | 'reliability' | 'power' | 'comfort' | 'storage' | 'economy';

export const CATEGORY_ICONS: Record<CategoryKey, Sprite> = {
  // Wrench (top right) and gear (bottom left)
  maintenance: [
    '..........x..x',
    '..........x..x',
    '..........xxxx',
    '...........xx.',
    '...........xx.',
    '..y..y.....xx.',
    'y.yyyy.y...xx.',
    '.yyyyyy....xx.',
    'yyy..yyy...xx.',
    'yyy..yyy...xx.',
    '.yyyyyy....xx.',
    'y.yyyy.y...xx.',
    '..y..y.....xx.',
  ],
  // Small car with a tick above it
  reliability: [
    '..........y..',
    '........yy...',
    'y......yy....',
    'yy....yy.....',
    '.yy..yy......',
    '..yyyy.......',
    '...yy........',
    '...xxxxxx....',
    '..xxxxxxxx...',
    'xxxxxxxxxxxx.',
    'xxxxxxxxxxxxx',
    '.xx.......xx.',
    '.xx.......xx.',
  ],
  // Engine block with intake, exhaust and fan
  power: [
    '....xxxx.....',
    '....xxxx.....',
    '..xxxxxxxxx..',
    '.xxxxxxxxxxx.',
    'xxxxxyyxxxxxx',
    'xx.xxyyxxx.xx',
    'xx.xxxxxxx.xx',
    'xxxxxxxxxxxxx',
    '.xxxxxxxxxxx.',
    '.xxxxxxxxxxx.',
    '..xxxxxxxxx..',
    '..xx.....xx..',
    '.............',
  ],
  // Sport seat on the left, fan on the right
  comfort: [
    'xxxx.........',
    'xxxx..yyyyy..',
    'xxxx.yy.y.yy.',
    'xxxx.y.yyy..y',
    'xxxx.yy.y.yy.',
    'xxxx..yyyyy..',
    'xxxxxxx..yy..',
    'xxxxxxx..yy..',
    'xxxxxxx..yy..',
    'xxxxxxx..yy..',
    '.xx..xx.yyyy.',
    '.xx..xx......',
    '.............',
  ],
  // Three cardboard boxes: two below, one on top
  storage: [
    '...xxxxxxx...',
    '...xxxyxxx...',
    '...xxxyxxx...',
    '...xxxyxxx...',
    'xxxxxx.xxxxxx',
    'xxyxxx.xxxyxx',
    'xxyxxx.xxxyxx',
    'xxxxxx.xxxxxx',
    'xxxxxx.xxxxxx',
    '.............',
    '.............',
    '.............',
    '.............',
  ],
  // Petrol pump (left) and a dollar sign (right)
  economy: [
    '.xxxxx.......',
    '.x...x....y..',
    '.xxxxx..yyyyy',
    '.x...x.xy.y..',
    '.xxxxx.xy.y..',
    '.xxxxx..yyyy.',
    '.xxxxx....yyx',
    '.xxxxx..y.y.x',
    '.xxxxx.xyyyy.',
    '.xxxxx....y..',
    'xxxxxxx......',
    'xxxxxxx......',
    '.............',
  ],
};

export function categoryPalette(main: string, accent: string): Palette {
  return { x: main, y: accent };
}
