/** Seconds into the three turns in the harbour note, at whole-second precision. */
function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export function harbourClocks(time: number, sign: 31 | 29 = 31) {
  const clocks = [
    { name: "Lantern", period: 8 },
    { name: "Foam", period: 13 },
    { name: "Sign", period: sign },
  ];
  const repeat = clocks.reduce(
    (seconds, clock) => (seconds / gcd(seconds, clock.period)) * clock.period,
    1,
  );
  return {
    repeat,
    clocks: clocks.map((clock) => ({ ...clock, phase: time % clock.period })),
  };
}

export function clockTime(seconds: number) {
  return (
    Math.floor(seconds / 60) +
    " min " +
    String(seconds % 60).padStart(2, "0") +
    " s"
  );
}
