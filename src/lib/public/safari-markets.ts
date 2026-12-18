export const safariMarkets = {
  kenya: {
    title: 'Kenya safaris',
    description:
      'Maasai Mara big cats, Amboseli elephants under Kilimanjaro, Tsavo, and the migration on the Kenyan side of the river.'
  },
} as const;

export function isSafariMarket(value: string): value is keyof typeof safariMarkets {
  return Object.hasOwn(safariMarkets, value);
}
