/** The Phasepaint Stage view string encodes the ink and every track, in order. */
export type ShowcaseView = {
  paused: boolean;
  ink: number;
  vector: [number, boolean][];
};

export function parseShowcaseView(
  input: string | null,
  tracks: readonly { max: number }[],
  hasInk = false,
): ShowcaseView | null {
  if (!input || input.length > 512) return null;
  const paused = input.startsWith("p");
  const [ink, ...samples] = input.slice(paused ? 1 : 0).split(".");
  if (ink !== "0" && !(hasInk && ink === "1")) return null;
  if (!tracks.length || samples.length !== tracks.length) return null;
  const vector: ShowcaseView["vector"] = [];
  for (const [index, sample] of samples.entries()) {
    const match = /^(0|[1-9]\d{0,9})(h?)$/.exec(sample);
    if (!match || Number(match[1]) > tracks[index].max) return null;
    vector.push([Number(match[1]), !match[2]]);
  }
  return { paused, ink: Number(ink), vector };
}
