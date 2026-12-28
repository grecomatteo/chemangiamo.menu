/** Tiene insieme gli orari: "19:00 – 23:30" non va a capo a metà. */
export function keepHours(hours: string): string {
  return hours.replace(/(\d)[ \t]*[-–][ \t]*(?=\d)/g, '$1\u00A0–\u2060\u00A0')
}
