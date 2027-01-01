export type ColorFamily = 'black' | 'brown' | 'grey' | 'blonde' | 'red';

export interface HairColor {
  code: string;
  label: string;
  family: ColorFamily;
}

export const COLOR_FAMILIES: { key: ColorFamily | 'all'; label: string }[] = [
  { key: 'all', label: 'All Colors' },
  { key: 'black', label: 'Black & Off-Black' },
  { key: 'brown', label: 'Browns' },
  { key: 'grey', label: 'Greys & Ash' },
  { key: 'blonde', label: 'Blonde & Light' },
  { key: 'red', label: 'Red & Auburn' },
];

export const HAIR_COLORS: HairColor[] = [
  { code: '1', label: 'Jet Black', family: 'black' },
  { code: '1C', label: 'Off Black', family: 'black' },
  { code: '1B', label: 'Natural Black', family: 'black' },
  { code: '1B10', label: 'Natural Black · 10% Grey', family: 'black' },
  { code: '1B20', label: 'Natural Black · 20% Grey', family: 'black' },
  { code: '1B30', label: 'Natural Black · 30% Grey', family: 'black' },
  { code: '1B40', label: 'Natural Black · 40% Grey', family: 'black' },
  { code: '1B50', label: 'Natural Black · 50% Grey', family: 'black' },
  { code: '1B65', label: 'Natural Black · 65% Grey', family: 'grey' },
  { code: '1B80', label: 'Natural Black · 80% Grey', family: 'grey' },
  { code: '2', label: 'Darkest Brown', family: 'brown' },
  { code: '210', label: 'Darkest Brown · 10% Grey', family: 'brown' },
  { code: '220', label: 'Darkest Brown · 20% Grey', family: 'brown' },
  { code: '240', label: 'Darkest Brown · 40% Grey', family: 'brown' },
  { code: '3', label: 'Dark Brown', family: 'brown' },
  { code: '310', label: 'Dark Brown · 10% Grey', family: 'brown' },
  { code: '320', label: 'Dark Brown · 20% Grey', family: 'brown' },
  { code: '340', label: 'Dark Brown · 40% Grey', family: 'brown' },
  { code: '350', label: 'Dark Brown · 50% Grey', family: 'brown' },
  { code: '365', label: 'Dark Brown · 65% Grey', family: 'grey' },
  { code: '380', label: 'Dark Brown · 80% Grey', family: 'grey' },
  { code: '4', label: 'Medium Brown', family: 'brown' },
  { code: '410', label: 'Medium Brown · 10% Grey', family: 'brown' },
  { code: '420', label: 'Medium Brown · 20% Grey', family: 'brown' },
  { code: '440', label: 'Medium Brown · 40% Grey', family: 'brown' },
  { code: '4ASH', label: 'Ash Medium Brown', family: 'grey' },
  { code: '5', label: 'Medium Light Brown', family: 'brown' },
  { code: '510', label: 'Medium Light Brown · 10% Grey', family: 'brown' },
  { code: '520', label: 'Medium Light Brown · 20% Grey', family: 'brown' },
  { code: '540', label: 'Medium Light Brown · 40% Grey', family: 'brown' },
  { code: '550', label: 'Medium Light Brown · 50% Grey', family: 'brown' },
  { code: '565', label: 'Medium Light Brown · 65% Grey', family: 'grey' },
  { code: '580', label: 'Medium Light Brown · 80% Grey', family: 'grey' },
  { code: '6', label: 'Light Brown', family: 'brown' },
  { code: '610', label: 'Light Brown · 10% Grey', family: 'brown' },
  { code: '620', label: 'Light Brown · 20% Grey', family: 'brown' },
  { code: '640', label: 'Light Brown · 40% Grey', family: 'brown' },
  { code: '7', label: 'Lightest Brown', family: 'brown' },
  { code: '720', label: 'Lightest Brown · 20% Grey', family: 'brown' },
  { code: '740', label: 'Lightest Brown · 40% Grey', family: 'brown' },
  { code: '7ASH', label: 'Ash Light Brown', family: 'grey' },
  { code: '17', label: 'Grey', family: 'grey' },
  { code: '1720', label: 'Grey · 20% Dark', family: 'grey' },
  { code: '1740', label: 'Grey · 40% Dark', family: 'grey' },
  { code: '1750', label: 'Grey · 50% Dark', family: 'grey' },
  { code: '1765', label: 'Grey · 65% Dark', family: 'grey' },
  { code: '1780', label: 'Grey · 80% Dark', family: 'grey' },
  { code: '18', label: 'Light Ash Blonde', family: 'blonde' },
  { code: '1820', label: 'Light Ash Blonde · 20% Grey', family: 'blonde' },
  { code: '20', label: 'Light Blonde', family: 'blonde' },
  { code: '22R', label: 'Auburn Red', family: 'red' },
  { code: '60R', label: 'Silver Grey', family: 'grey' },
  { code: '613', label: 'Platinum Blonde', family: 'blonde' },
];

export function colorImage(code: string): string {
  const file = code.replace('#', '').toUpperCase();
  return `/images/colors/${file}.webp`;
}
