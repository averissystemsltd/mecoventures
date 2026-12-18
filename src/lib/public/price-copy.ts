// Optional activity fees also occur in CMS prose, outside the rate tables.
const money =
  /(?:\b(?:USD|KES|KSH)\.?|(?:US)?\$)(?:\s|&nbsp;)*\d[\d,]*(?:\.\d+)?(?:\s*(?:-|\u2013|to)\s*(?:US)?\$?\d[\d,]*(?:\.\d+)?)?(?:\s+per\s+(?:person|adult|child))?/gi;

export function publicPriceCopy(value: string, visible: boolean): string {
  return visible ? value : value.replace(money, 'a price available on request');
}
