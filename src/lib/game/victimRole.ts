/** How the case's central person is labelled: a theft has an injured party, a missing-person case a missing person. */
export function victimRole(crimeType: string): { eyebrow: string; nav: string; badge?: string } {
  const t = crimeType.toLowerCase();
  if (/tyveri|indbrud|røveri|bedrageri/.test(t)) return { eyebrow: "Forurettede", nav: "Forurettede" };
  if (/forsvind|savn/.test(t)) return { eyebrow: "Den savnede", nav: "Den savnede", badge: "SAVNET" };
  return { eyebrow: "Offer", nav: "Offer", badge: "AFDØD" };
}
