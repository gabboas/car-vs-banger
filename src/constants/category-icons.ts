import type { Palette, Sprite } from '@/constants/arcade-art';

/*
 * Small pixel icons for the six comparison categories, in the same arcade
 * style as the logo. 16 x 16 grid, one bold shape each so they are easy
 * to tell apart. One letter = one pixel: x = the category colour,
 * y = a hole cut into the shape (drawn in the card colour), "." = empty.
 * Each category also has its own colour, see CategoryColors in theme.ts.
 */
export type CategoryKey = 'maintenance' | 'reliability' | 'power' | 'comfort' | 'storage' | 'economy';

export const CATEGORY_ICONS: Record<CategoryKey, Sprite> = {
  // Spanner (diagonal)
  maintenance: [
    '..........xxx...',
    '.........xxx....',
    '........xxx...x.',
    '........xxx..xx.',
    '........xxxxxxx.',
    '.......xxxxxxx..',
    '......xxxxxx....',
    '.....xxxx.......',
    '....xxxx........',
    '...xxxx.........',
    '..xxxx..........',
    '.xxxx...........',
    '.xxx............',
    '..x.............',
    '................',
    '................',
  ],
  // Shield with a tick cut out
  reliability: [
    '................',
    '.xxxxxxxxxxxxxx.',
    '.xxxxxxxxxxxxxx.',
    '.xxxxxxxxxxxyxx.',
    '.xxxxxxxxxxyyxx.',
    '.xxxxxxxxxyyyxx.',
    '.xxyxxxxxyyyxxx.',
    '.xxyyxxxyyyxxxx.',
    '.xxyyyxyyyxxxxx.',
    '..xxyyyyyxxxxx..',
    '..xxxyyyxxxxxx..',
    '...xxxyxxxxxx...',
    '....xxxxxxxx....',
    '.....xxxxxx.....',
    '......xxxx......',
    '.......xx.......',
  ],
  // Lightning bolt
  power: [
    '..........xxx...',
    '.........xxx....',
    '........xxx.....',
    '.......xxx......',
    '......xxx.......',
    '.....xxx........',
    '....xxxxxxxxx...',
    '...xxxxxxxxx....',
    '........xxx.....',
    '.......xxx......',
    '......xxx.......',
    '.....xxx........',
    '....xxx.........',
    '...xx...........',
    '..x.............',
    '................',
  ],
  // Car seat, side view, with headrest
  comfort: [
    '..xxx...........',
    '..xxxx..........',
    '..xxxx..........',
    '...xx...........',
    '...xxx..........',
    '...xxxx.........',
    '...xxxx.........',
    '....xxx.........',
    '....xxx.........',
    '....xxxx........',
    '....xxxyxxxxxx..',
    '....xxxyxxxxxxx.',
    '.....xxyxxxxxxx.',
    '......xxxxxxxx..',
    '.......x....x...',
    '......xxxxxxxx..',
  ],
  // Suitcase with a handle
  storage: [
    '................',
    '.....xxxxxx.....',
    '.....x....x.....',
    '.....x....x.....',
    '.xxxxxxxxxxxxxx.',
    '.xxxxxxxxxxxxxx.',
    '.xxyxxxxxxxxyxx.',
    '.xxyxxxxxxxxyxx.',
    '.xxyxxxxxxxxyxx.',
    '.xxyxxxxxxxxyxx.',
    '.xxyxxxxxxxxyxx.',
    '.xxyxxxxxxxxyxx.',
    '.xxxxxxxxxxxxxx.',
    '.xxxxxxxxxxxxxx.',
    '..xx........xx..',
    '................',
  ],
  // Fuel drop with a euro sign cut out
  economy: [
    '.......x........',
    '......xxx.......',
    '......xxx.......',
    '.....xxxxx......',
    '.....xxxxx......',
    '....xxxxxxx.....',
    '...xxxxxxxxx....',
    '...xxxyyyyxx....',
    '..xxxyyxxxxxx...',
    '..xxyyyyyxxxx...',
    '..xxxyyxxxxxx...',
    '..xxyyyyyxxxx...',
    '...xxxyyyyxx....',
    '....xxxxxxx.....',
    '......xxx.......',
    '................',
  ],
};

// main = the category colour, hole = the colour behind the icon (usually the card).
export function categoryPalette(main: string, hole: string): Palette {
  return { x: main, y: hole };
}
