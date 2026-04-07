import { GRADE_RANK } from "@/domain/constants";
import {
  compareTechniqueStrength,
  techniqueFocusScore,
  techniqueTraitValue,
} from "@/domain/techniques";
import type { AiStrategyType, Technique, TraitType } from "@/domain/types";

interface TechniqueAllocation {
  readonly index: number;
  readonly amount: number;
}

function weakestIndexByScore(
  techniques: readonly Technique[],
  score: (technique: Technique) => number
): number {
  let weakestIndex = 0;
  let weakestScore = score(techniques[0]);

  for (let index = 1; index < techniques.length; index += 1) {
    const currentScore = score(techniques[index]);

    if (currentScore < weakestScore) {
      weakestScore = currentScore;
      weakestIndex = index;
    }
  }

  return weakestIndex;
}

function lowestGradeIndex(techniques: readonly Technique[]): number {
  return weakestIndexByScore(techniques, (technique) => {
    return GRADE_RANK[technique.grade] * 100 + technique.level;
  });
}

function hasTrait(technique: Technique, trait: TraitType): boolean {
  return technique.traits.some((entry) => entry.type === trait);
}

function hasAnyTrait(
  technique: Technique,
  traits: readonly TraitType[]
): boolean {
  return traits.some((trait) => hasTrait(technique, trait));
}

function relatedTraitCount(
  technique: Technique,
  traits: readonly TraitType[]
): number {
  return technique.traits.filter((trait) => traits.includes(trait.type)).length;
}

function strongestIndexByScore(
  techniques: readonly Technique[],
  score: (technique: Technique) => number
): number {
  let strongestIndex = 0;
  let strongestScore = score(techniques[0]);

  for (let index = 1; index < techniques.length; index += 1) {
    const currentScore = score(techniques[index]);

    if (currentScore > strongestScore) {
      strongestScore = currentScore;
      strongestIndex = index;
    }
  }

  return strongestIndex;
}

function focusTraitsForStrategy(strategy: AiStrategyType): readonly TraitType[] {
  switch (strategy) {
    case "berserker":
      return ["attack"];
    case "guardian":
      return ["maxHp", "defense"];
    case "gambler":
      return ["critChance", "critDamage"];
    case "balanced":
      return ["attack", "defense", "maxHp"];
    case "gradeChaser":
      return ["attack", "maxHp", "defense", "speed"];
    case "drainer":
      return ["dodge", "lifeSteal"];
  }
}

function techniquePriorityScore(
  technique: Technique,
  strategy: AiStrategyType
): number {
  const focusScore = techniqueFocusScore(
    technique,
    focusTraitsForStrategy(strategy)
  );

  if (strategy === "gradeChaser") {
    return GRADE_RANK[technique.grade] * 100 + technique.level;
  }

  return focusScore * 100 + GRADE_RANK[technique.grade] * 10 + technique.level;
}

export function chooseReplacementIndex(
  strategy: AiStrategyType,
  equipped: readonly Technique[],
  incoming: Technique
): number | null {
  if (equipped.length === 0) {
    return 0;
  }

  switch (strategy) {
    case "berserker": {
      if (hasTrait(incoming, "attack")) {
        return weakestIndexByScore(equipped, (technique) => {
          return techniqueTraitValue(technique, "attack");
        });
      }

      const weakestIndex = lowestGradeIndex(equipped);
      return compareTechniqueStrength(incoming, equipped[weakestIndex]) >= 0
        ? weakestIndex
        : null;
    }
    case "guardian": {
      if (hasAnyTrait(incoming, ["maxHp", "defense"])) {
        return weakestIndexByScore(equipped, (technique) => {
          return techniqueFocusScore(technique, ["maxHp", "defense"]);
        });
      }

      const weakestIndex = lowestGradeIndex(equipped);
      return compareTechniqueStrength(incoming, equipped[weakestIndex]) >= 0
        ? weakestIndex
        : null;
    }
    case "gambler": {
      const weakestCritIndex = weakestIndexByScore(equipped, (technique) => {
        return techniqueFocusScore(technique, ["critChance", "critDamage"]);
      });

      if (relatedTraitCount(incoming, ["critChance", "critDamage"]) >= 2) {
        return weakestCritIndex;
      }

      return compareTechniqueStrength(
        incoming,
        equipped[weakestCritIndex]
      ) >= 0
        ? weakestCritIndex
        : null;
    }
    case "balanced": {
      const weakestIndex = weakestIndexByScore(equipped, (technique) => {
        return GRADE_RANK[technique.grade] * 100 + technique.level;
      });

      return compareTechniqueStrength(incoming, equipped[weakestIndex]) > 0
        ? weakestIndex
        : null;
    }
    case "gradeChaser": {
      const weakestIndex = lowestGradeIndex(equipped);
      return compareTechniqueStrength(incoming, equipped[weakestIndex]) > 0
        ? weakestIndex
        : null;
    }
    case "drainer": {
      if (hasAnyTrait(incoming, ["dodge", "lifeSteal"])) {
        return weakestIndexByScore(equipped, (technique) => {
          return techniqueFocusScore(technique, ["dodge", "lifeSteal"]);
        });
      }

      const weakestIndex = lowestGradeIndex(equipped);
      return compareTechniqueStrength(incoming, equipped[weakestIndex]) >= 0
        ? weakestIndex
        : null;
    }
  }
}

export function allocateTechniqueExperience(
  strategy: AiStrategyType,
  techniques: readonly Technique[],
  totalExperience: number
): readonly TechniqueAllocation[] {
  if (techniques.length === 0 || totalExperience <= 0) {
    return [];
  }

  if (strategy === "balanced") {
    const base = Math.floor(totalExperience / techniques.length);
    const remainder = totalExperience - base * techniques.length;
    const strongestIndex = strongestIndexByScore(techniques, (technique) => {
      return GRADE_RANK[technique.grade] * 100 + technique.level;
    });

    return techniques.map((_, index) => {
      if (index === strongestIndex) {
        return {
          index,
          amount: base + remainder,
        };
      }

      return {
        index,
        amount: base,
      };
    });
  }

  const strongestIndex = strongestIndexByScore(techniques, (technique) => {
    return techniquePriorityScore(technique, strategy);
  });

  return [
    {
      index: strongestIndex,
      amount: totalExperience,
    },
  ];
}
