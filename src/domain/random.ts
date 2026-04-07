const RANDOM_DENOMINATOR = 4_294_967_296;

export interface RandomResult<Value> {
  readonly seed: number;
  readonly value: Value;
}

export function normalizeSeed(seed: number): number {
  const normalized = Math.abs(Math.trunc(seed)) % RANDOM_DENOMINATOR;
  return normalized === 0 ? 1 : normalized;
}

export function nextRandom(seed: number): RandomResult<number> {
  const nextSeed = normalizeSeed(seed + 0x6d2b79f5);
  let mixed = nextSeed;

  mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
  mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);

  return {
    seed: nextSeed,
    value: ((mixed ^ (mixed >>> 14)) >>> 0) / RANDOM_DENOMINATOR,
  };
}

export function randomInt(
  seed: number,
  minInclusive: number,
  maxInclusive: number
): RandomResult<number> {
  const result = nextRandom(seed);
  const span = maxInclusive - minInclusive + 1;

  return {
    seed: result.seed,
    value: Math.floor(result.value * span) + minInclusive,
  };
}

export function pickOne<Value>(
  seed: number,
  items: readonly Value[]
): RandomResult<Value> {
  if (items.length === 0) {
    throw new Error("Cannot pick from an empty array.");
  }

  const result = randomInt(seed, 0, items.length - 1);

  return {
    seed: result.seed,
    value: items[result.value],
  };
}

export function weightedPick<Value>(
  seed: number,
  entries: readonly { readonly value: Value; readonly weight: number }[]
): RandomResult<Value> {
  const totalWeight = entries.reduce((sum, entry) => sum + entry.weight, 0);

  if (totalWeight <= 0) {
    throw new Error("Weighted pick requires a positive total weight.");
  }

  const roll = nextRandom(seed);
  let cursor = roll.value * totalWeight;

  for (const entry of entries) {
    cursor -= entry.weight;

    if (cursor <= 0) {
      return {
        seed: roll.seed,
        value: entry.value,
      };
    }
  }

  const lastEntry = entries[entries.length - 1];

  if (!lastEntry) {
    throw new Error("Weighted pick requires at least one entry.");
  }

  return {
    seed: roll.seed,
    value: lastEntry.value,
  };
}

export function shuffle<Value>(
  seed: number,
  items: readonly Value[]
): RandomResult<readonly Value[]> {
  const output = [...items];
  let currentSeed = seed;

  for (let index = output.length - 1; index > 0; index -= 1) {
    const result = randomInt(currentSeed, 0, index);
    currentSeed = result.seed;

    [output[index], output[result.value]] = [
      output[result.value],
      output[index],
    ];
  }

  return {
    seed: currentSeed,
    value: output,
  };
}

export function takeDistinct<Value>(
  seed: number,
  items: readonly Value[],
  count: number
): RandomResult<readonly Value[]> {
  if (count > items.length) {
    throw new Error("Cannot take more distinct values than the source length.");
  }

  const shuffled = shuffle(seed, items);

  return {
    seed: shuffled.seed,
    value: shuffled.value.slice(0, count),
  };
}

export function createId(
  seed: number,
  prefix: string
): RandomResult<string> {
  const result = randomInt(seed, 100_000, 999_999);

  return {
    seed: result.seed,
    value: `${prefix}-${result.value}`,
  };
}
