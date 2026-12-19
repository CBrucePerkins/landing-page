// When closed beta testing starts. Shown across the site as a month and year
// in the visitor's language ("January 2027", "januar 2027"), through the
// `monthYear` date format (i18n/request.ts): messages write it as
// {start, date, monthYear}. Change it here.
export const BETA_START = new Date(Date.UTC(2027, 0, 1));

/** The start as text, for places outside the translated pages (the English blog). */
export const betaStartIn = (locale: string) =>
  new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }).format(BETA_START);
