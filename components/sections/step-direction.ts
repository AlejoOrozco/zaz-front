export type StepMotion = "forward" | "back";

/** Compare two steps in a fixed order. Equal indexes count as forward. */
export function stepDirection<T extends string>(
  steps: readonly T[],
  from: T,
  to: T,
): StepMotion {
  if (steps.indexOf(to) >= steps.indexOf(from)) return "forward";
  return "back";
}
