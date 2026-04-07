import { describe, expect, it } from "vitest";

import {
  awardTechniqueExperience,
  createTechnique,
  resetTechniqueForLibrary,
  techniqueTierForLevel,
} from "@/domain/techniques";

describe("techniques", () => {
  it("creates techniques with the configured trait count", () => {
    const result = createTechnique(101, { grade: "宇" });

    expect(result.technique.grade).toBe("宇");
    expect(result.technique.level).toBe(1);
    expect(result.technique.traits).toHaveLength(6);
  });

  it("levels up a technique and improves one of its traits", () => {
    const created = createTechnique(202, { grade: "地" });
    const originalValues = created.technique.traits.map((trait) => trait.value);
    const progressed = awardTechniqueExperience(
      created.seed,
      created.technique,
      160
    );

    expect(progressed.technique.level).toBe(3);
    expect(techniqueTierForLevel("地", progressed.technique.level)).toBe("小成");
    expect(progressed.technique.traits.some((trait, index) => {
      return trait.value > originalValues[index];
    })).toBe(true);
  });

  it("resets a dropped technique back to level 1 for the library", () => {
    const created = createTechnique(303, { grade: "洪" });
    const progressed = awardTechniqueExperience(
      created.seed,
      created.technique,
      240
    );
    const reset = resetTechniqueForLibrary(progressed.seed, progressed.technique);

    expect(reset.technique.level).toBe(1);
    expect(reset.technique.experience).toBe(0);
    expect(reset.technique.traits.every((trait) => trait.value === 0.02)).toBe(
      true
    );
  });
});
