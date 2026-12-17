/** All money is integer kobo. Never divide until the value is rendered. */
export function nairaToKobo(naira: number): number {
  return Math.round(naira * 100);
}

export function koboToNaira(kobo: number): number {
  return kobo / 100;
}

export function formatNaira(kobo: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 2,
  }).format(kobo / 100);
}

/** Round half up to the nearest kobo. */
export function roundKobo(value: number): number {
  return Math.round(value);
}

export function percentOf(amountKobo: number, rate: number): number {
  return roundKobo(amountKobo * rate);
}
