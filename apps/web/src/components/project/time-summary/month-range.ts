/** First day of the month containing `date`, at local midnight. */
export function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function shiftMonth(month: Date, delta: number) {
  return new Date(month.getFullYear(), month.getMonth() + delta, 1);
}

export function isSameMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

/**
 * The month as the summary endpoint's range, in the viewer's time zone: an
 * ISO `to` is exclusive, so it is the start of the next month.
 */
export function monthRange(month: Date) {
  return {
    from: startOfMonth(month).toISOString(),
    to: shiftMonth(month, 1).toISOString(),
  };
}
