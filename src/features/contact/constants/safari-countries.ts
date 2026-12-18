export const SAFARI_DESTINATION_COUNTRIES = ['Kenya'] as const;
export type SafariDestinationCountry = (typeof SAFARI_DESTINATION_COUNTRIES)[number];
export const SAFARI_DESTINATION_OPTIONS: Array<{ code: string; country: SafariDestinationCountry }> = [
 {code:'KE',country:'Kenya'}
];
