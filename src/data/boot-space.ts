/**
 * Boot space (storage) in litres, seats up, rounded. Our own rough figures from
 * typical manufacturer specs for the common version of each model (Dec 2026).
 * Estate or saloon versions of the same model differ, so the screen says "about".
 */
const BOOT_LITRES: Record<string, number> = {
  'volkswagen golf': 380, 'volkswagen polo': 351, 'volkswagen passat': 600, 'volkswagen tiguan': 520,
  'skoda octavia': 600, 'skoda fabia': 330, 'skoda kodiaq': 650, 'seat leon': 380, 'seat ibiza': 355,
  'mini countryman': 450, 'mini cooper': 211, 'toyota corolla': 361, 'toyota yaris': 286, 'toyota yaris cross': 397,
  'toyota rav4': 580, 'toyota c-hr': 377, 'ford focus': 375, 'ford fiesta': 292, 'ford kuga': 475,
  'hyundai tucson': 513, 'hyundai i30': 395, 'hyundai i20': 352, 'kia sportage': 491, 'kia ceed': 395,
  'kia picanto': 255, 'nissan qashqai': 430, 'nissan juke': 422, 'renault clio': 340, 'renault captur': 422,
  'peugeot 208': 311, 'peugeot 2008': 434, 'peugeot 308': 412, 'citroen c3': 300, 'opel corsa': 309,
  'opel astra': 422, 'mazda 3': 358, 'mazda cx-5': 506, 'honda civic': 410, 'honda jazz': 304,
  'bmw 3 series': 480, 'bmw 1 series': 380, 'audi a3': 365, 'audi a4': 460, 'mercedes-benz c-class': 455,
  'volvo xc60': 505, 'dacia sandero': 328, 'dacia duster': 445, 'suzuki swift': 265, 'tesla model 3': 425,
};

const BY_BODY: Record<string, number> = { Hatchback: 350, Saloon: 450, Estate: 560, SUV: 450 };

export type Boot = { litres: number; estimated: boolean };

/** Boot size for a car: exact figure if we know the model, else a guess from the body type. */
export function bootFor(make: string, model: string, body?: string): Boot {
  const known = BOOT_LITRES[`${make} ${model}`.toLowerCase()];
  if (known) return { litres: known, estimated: false };
  return { litres: (body && BY_BODY[body]) || 380, estimated: true };
}
