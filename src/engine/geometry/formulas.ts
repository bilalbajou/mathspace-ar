/**
 * The formulas behind each solid, written once so the documentation, the demo
 * screen and the tests all quote the same text.
 */
import type { SolidId } from '../types';

export const SOLID_FORMULAS: Readonly<Record<SolidId, readonly string[]>> = {
  cube: ['V = a³', 'A = 6a²', 'A_lat = 4a²', 'A_base = a²', 'P = 4a'],
  sphere: ['V = (4/3)πr³', 'A = 4πr²'],
  cylinder: ['V = πr²h', 'A = 2πr(r + h)', 'A_lat = 2πrh', 'A_base = πr²', 'P = 2πr'],
  cone: ['l = √(r² + h²)', 'V = (1/3)πr²h', 'A = πr(r + l)', 'A_lat = πrl', 'A_base = πr²'],
  rectangularPrism: ['V = lwh', 'A = 2(lw + lh + wh)', 'A_lat = 2h(l + w)', 'A_base = lw'],
  triangularPrism: [
    's = (a + b + c)/2',
    'A_base = √(s(s−a)(s−b)(s−c))',
    'V = A_base × L',
    'A_lat = (a + b + c) × L',
  ],
  pyramid: ['A_base = ab', 'A_lat = a·l_a + b·l_b', 'V = (1/3)A_base·h', 'l_a = √(h² + (b/2)²)'],
};
