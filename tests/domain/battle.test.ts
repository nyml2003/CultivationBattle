import { describe, expect, it } from "vitest";

import { advanceBattle, createBattle } from "@/domain/battle";
import type { Combatant } from "@/domain/types";

function createCombatant(overrides: Partial<Combatant>): Combatant {
  return {
    id: overrides.id ?? "fighter",
    name: overrides.name ?? "修士",
    title: overrides.title ?? "试炼者",
    kind: overrides.kind ?? "ai",
    strategy: overrides.strategy ?? "balanced",
    level: overrides.level ?? 1,
    experience: overrides.experience ?? 0,
    baseAttributes:
      overrides.baseAttributes ?? {
        maxHp: 1_000,
        attack: 90,
        defense: 40,
        critChance: 0.08,
        critDamage: 1.5,
        hit: 0.98,
        dodge: 0.02,
        speed: 18,
        armorBreak: 0,
        lifeSteal: 0,
        reflect: 0,
      },
    equippedTechniques: overrides.equippedTechniques ?? [],
  };
}

describe("battle", () => {
  it("advances a battle and appends log entries", () => {
    const left = createCombatant({
      id: "left",
      name: "左修",
      baseAttributes: {
        maxHp: 1_000,
        attack: 100,
        defense: 32,
        critChance: 0.05,
        critDamage: 1.5,
        hit: 1,
        dodge: 0,
        speed: 22,
        armorBreak: 0,
        lifeSteal: 0,
        reflect: 0,
      },
    });
    const right = createCombatant({
      id: "right",
      name: "右修",
      baseAttributes: {
        maxHp: 900,
        attack: 70,
        defense: 24,
        critChance: 0.05,
        critDamage: 1.5,
        hit: 0.95,
        dodge: 0,
        speed: 12,
        armorBreak: 0,
        lifeSteal: 0,
        reflect: 0,
      },
    });
    const battle = createBattle(99, left, right);
    const advanced = advanceBattle(battle.seed, battle.battle, left, right);

    expect(advanced.battle.turn).toBe(1);
    expect(advanced.battle.logs.length).toBeGreaterThan(1);
    expect(
      advanced.battle.logs.some((log) => log.message.includes("发起攻击"))
    ).toBe(true);
  });

  it("resolves the battle when one side falls", () => {
    const left = createCombatant({
      id: "left",
      name: "左修",
      baseAttributes: {
        maxHp: 1_000,
        attack: 260,
        defense: 30,
        critChance: 0,
        critDamage: 1.5,
        hit: 1,
        dodge: 0,
        speed: 30,
        armorBreak: 0,
        lifeSteal: 0,
        reflect: 0,
      },
    });
    const right = createCombatant({
      id: "right",
      name: "右修",
      baseAttributes: {
        maxHp: 120,
        attack: 20,
        defense: 0,
        critChance: 0,
        critDamage: 1.5,
        hit: 0.8,
        dodge: 0,
        speed: 1,
        armorBreak: 0,
        lifeSteal: 0,
        reflect: 0,
      },
    });
    const battle = createBattle(1, left, right);
    const advanced = advanceBattle(battle.seed, battle.battle, left, right);

    expect(advanced.battle.status).toBe("resolved");
    expect(advanced.battle.resolution?.winnerId).toBe("left");
    expect(advanced.battle.resolution?.totalExperience).toBeGreaterThan(0);
  });
});
