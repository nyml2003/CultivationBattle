import {
  createEmptyTraitValues,
  DEFAULT_ATTRIBUTES,
  MAX_FINAL_SPEED,
} from "@/domain/constants";
import { techniqueTierMultiplier } from "@/domain/techniques";
import type {
  Combatant,
  EffectiveAttributes,
  Technique,
  TraitType,
} from "@/domain/types";

function baseAttributesForLevel(combatant: Combatant): EffectiveAttributes {
  const levelGain = combatant.level - 1;

  return {
    maxHp: combatant.baseAttributes.maxHp + levelGain * 50,
    attack: combatant.baseAttributes.attack + levelGain * 8,
    defense: combatant.baseAttributes.defense + levelGain * 4,
    critChance: Math.min(
      0.2,
      combatant.baseAttributes.critChance + Math.floor(levelGain / 2) * 0.01
    ),
    critDamage: Math.min(
      2,
      combatant.baseAttributes.critDamage + Math.floor(levelGain / 3) * 0.05
    ),
    hit: Math.min(
      1,
      combatant.baseAttributes.hit + Math.floor(levelGain / 5) * 0.01
    ),
    dodge: Math.min(
      0.15,
      combatant.baseAttributes.dodge + Math.floor(levelGain / 4) * 0.01
    ),
    speed: Math.min(
      35,
      combatant.baseAttributes.speed + Math.floor(levelGain / 3)
    ),
    armorBreak: combatant.baseAttributes.armorBreak,
    lifeSteal: combatant.baseAttributes.lifeSteal,
    reflect: combatant.baseAttributes.reflect,
  };
}

function techniqueBonusTotals(
  techniques: readonly Technique[]
): Record<TraitType, number> {
  const totals = createEmptyTraitValues();

  for (const technique of techniques) {
    const multiplier = techniqueTierMultiplier(technique);

    for (const trait of technique.traits) {
      totals[trait.type] += trait.value * multiplier;
    }
  }

  return totals;
}

export function resolveCombatStats(combatant: Combatant): EffectiveAttributes {
  const base = baseAttributesForLevel(combatant);
  const bonus = techniqueBonusTotals(combatant.equippedTechniques);

  return {
    maxHp: base.maxHp * (1 + bonus.maxHp),
    attack: base.attack * (1 + bonus.attack),
    defense: base.defense * (1 + bonus.defense),
    critChance: Math.min(1, base.critChance * (1 + bonus.critChance)),
    critDamage: base.critDamage * (1 + bonus.critDamage),
    hit: Math.min(1, base.hit * (1 + bonus.hit)),
    dodge: Math.min(0.95, base.dodge * (1 + bonus.dodge)),
    speed: Math.min(MAX_FINAL_SPEED, base.speed * (1 + bonus.speed)),
    armorBreak: bonus.armorBreak,
    lifeSteal: bonus.lifeSteal,
    reflect: bonus.reflect,
  };
}

export function createAttributesSnapshot(): EffectiveAttributes {
  return { ...DEFAULT_ATTRIBUTES };
}
