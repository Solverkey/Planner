/** Compact "12 h 05 min" style duration for time-tracking totals. */
export function formatHours(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours} h ${minutes.toString().padStart(2, "0")} min`;
  }
  if (minutes === 0 && seconds > 0) {
    return "< 1 min";
  }
  return `${minutes} min`;
}
