export const ACCESS_LEVELS: Record<number, string> = {
  10: "Guest",
  15: "Planner",
  20: "Reporter",
  30: "Developer",
  40: "Maintainer",
  50: "Owner",
};

export function accessLevelLabel(level: number): string {
  return ACCESS_LEVELS[level] ?? `Unknown (${level})`;
}
