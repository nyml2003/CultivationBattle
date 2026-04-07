import {
  GENERAL_GRADE_WEIGHTS,
  GRADE_RANK,
  INITIAL_TECHNIQUE_TRAIT_VALUE,
  TECHNIQUE_GENERATION_TRAITS,
  TECHNIQUE_GRADE_CONFIG,
  TECHNIQUE_LEVEL_INCREMENT,
  TECHNIQUE_TIER_MULTIPLIER,
  TRAIT_LABELS,
} from "@/domain/constants";
import { createId, pickOne, takeDistinct, weightedPick } from "@/domain/random";
import type {
  Technique,
  TechniqueGrade,
  TechniqueTier,
  TraitType,
} from "@/domain/types";
import { TECHNIQUE_GRADES } from "@/domain/types";

const TECHNIQUE_NAME_PREFIXES = [
  "赤炎",
  "玄霜",
  "青木",
  "落雷",
  "流云",
  "寒魄",
  "惊鸿",
  "荒骨",
  "天璇",
  "苍岳",
  "暮雪",
  "裂空",
  "浮光",
  "幽泉",
];

const TECHNIQUE_NAME_SUFFIXES = [
  "诀",
  "经",
  "录",
  "印",
  "图",
  "典",
  "篇",
  "残卷",
];

export interface TechniqueGenerationOptions {
  readonly grade?: TechniqueGrade;
  readonly allowedGrades?: readonly TechniqueGrade[];
}

export interface TechniqueProgressResult {
  readonly technique: Technique;
  readonly remainingExperience: number;
  readonly seed: number;
  readonly events: readonly string[];
}

function weightedEntriesFromGrades(
  grades: readonly TechniqueGrade[]
): readonly { readonly value: TechniqueGrade; readonly weight: number }[] {
  return grades
    .map((grade) => ({
      value: grade,
      weight: GENERAL_GRADE_WEIGHTS[grade],
    }))
    .filter((entry) => entry.weight > 0);
}

function resolveTechniqueGrade(
  seed: number,
  options: TechniqueGenerationOptions
) {
  if (options.grade) {
    return {
      seed,
      value: options.grade,
    };
  }

  const grades = options.allowedGrades ?? TECHNIQUE_GRADES;
  return weightedPick(seed, weightedEntriesFromGrades(grades));
}

function createTechniqueName(seed: number) {
  const prefix = pickOne(seed, TECHNIQUE_NAME_PREFIXES);
  const suffix = pickOne(prefix.seed, TECHNIQUE_NAME_SUFFIXES);

  return {
    seed: suffix.seed,
    value: `${prefix.value}${suffix.value}`,
  };
}

function createInitialTraits(
  seed: number,
  grade: TechniqueGrade
) {
  const traitCount = TECHNIQUE_GRADE_CONFIG[grade].traitCount;
  const selectedTraits = takeDistinct(
    seed,
    TECHNIQUE_GENERATION_TRAITS,
    traitCount
  );

  return {
    seed: selectedTraits.seed,
    value: selectedTraits.value.map((type) => ({
      type,
      value: INITIAL_TECHNIQUE_TRAIT_VALUE,
    })),
  };
}

export function techniqueTierForLevel(
  grade: TechniqueGrade,
  level: number
): TechniqueTier {
  const thresholds = TECHNIQUE_GRADE_CONFIG[grade].tierThresholds;

  if (level >= thresholds.圆满) {
    return "圆满";
  }

  if (level >= thresholds.大成) {
    return "大成";
  }

  if (level >= thresholds.小成) {
    return "小成";
  }

  return "入门";
}

export function techniqueTierMultiplier(technique: Technique): number {
  return TECHNIQUE_TIER_MULTIPLIER[
    techniqueTierForLevel(technique.grade, technique.level)
  ];
}

export function techniqueTraitValue(
  technique: Technique,
  traitType: TraitType
): number {
  return technique.traits.reduce((sum, trait) => {
    return sum + (trait.type === traitType ? trait.value : 0);
  }, 0);
}

export function techniqueFocusScore(
  technique: Technique,
  focusTraits: readonly TraitType[]
): number {
  return focusTraits.reduce((sum, traitType) => {
    return sum + techniqueTraitValue(technique, traitType);
  }, 0);
}

export function compareTechniqueStrength(
  left: Technique,
  right: Technique
): number {
  if (GRADE_RANK[left.grade] !== GRADE_RANK[right.grade]) {
    return GRADE_RANK[left.grade] - GRADE_RANK[right.grade];
  }

  return left.level - right.level;
}

export function describeTechnique(technique: Technique): string {
  return `${technique.grade}级功法·${technique.name}（${technique.level}级，${techniqueTierForLevel(
    technique.grade,
    technique.level
  )}）`;
}

export function describeTechniqueTraits(technique: Technique): string {
  return technique.traits
    .map((trait) => `${TRAIT_LABELS[trait.type]}+${Math.round(trait.value * 100)}%`)
    .join(" / ");
}

export function createTechnique(
  seed: number,
  options: TechniqueGenerationOptions = {}
): { readonly technique: Technique; readonly seed: number } {
  const gradeResult = resolveTechniqueGrade(seed, options);
  const nameResult = createTechniqueName(gradeResult.seed);
  const traitsResult = createInitialTraits(nameResult.seed, gradeResult.value);
  const idResult = createId(traitsResult.seed, "technique");

  return {
    seed: idResult.seed,
    technique: {
      id: idResult.value,
      name: nameResult.value,
      grade: gradeResult.value,
      level: 1,
      experience: 0,
      traits: traitsResult.value,
    },
  };
}

export function cloneTechnique(
  seed: number,
  technique: Technique
): { readonly technique: Technique; readonly seed: number } {
  const idResult = createId(seed, "technique");

  return {
    seed: idResult.seed,
    technique: {
      ...technique,
      id: idResult.value,
      traits: technique.traits.map((trait) => ({ ...trait })),
    },
  };
}

export function resetTechniqueForLibrary(
  seed: number,
  technique: Technique
): { readonly technique: Technique; readonly seed: number } {
  const idResult = createId(seed, "library-technique");

  return {
    seed: idResult.seed,
    technique: {
      ...technique,
      id: idResult.value,
      level: 1,
      experience: 0,
      traits: technique.traits.map((trait) => ({
        type: trait.type,
        value: INITIAL_TECHNIQUE_TRAIT_VALUE,
      })),
    },
  };
}

export function awardTechniqueExperience(
  seed: number,
  technique: Technique,
  experience: number
): TechniqueProgressResult {
  const config = TECHNIQUE_GRADE_CONFIG[technique.grade];
  let currentTechnique: Technique = {
    ...technique,
    traits: technique.traits.map((trait) => ({ ...trait })),
  };
  let currentSeed = seed;
  let remainingExperience = experience;
  const events: string[] = [];

  while (
    remainingExperience > 0 &&
    currentTechnique.level < config.levelCap
  ) {
    const required = config.expPerLevel - currentTechnique.experience;
    const spent = Math.min(required, remainingExperience);
    const previousTier = techniqueTierForLevel(
      currentTechnique.grade,
      currentTechnique.level
    );

    remainingExperience -= spent;
    currentTechnique = {
      ...currentTechnique,
      experience: currentTechnique.experience + spent,
    };

    if (currentTechnique.experience < config.expPerLevel) {
      continue;
    }

    const traitPick = pickOne(currentSeed, currentTechnique.traits);
    currentSeed = traitPick.seed;

    currentTechnique = {
      ...currentTechnique,
      level: currentTechnique.level + 1,
      experience: 0,
      traits: currentTechnique.traits.map((trait) => {
        if (trait.type !== traitPick.value.type) {
          return trait;
        }

        return {
          ...trait,
          value: trait.value + TECHNIQUE_LEVEL_INCREMENT,
        };
      }),
    };

    events.push(
      `${describeTechnique(currentTechnique)} 的 ${TRAIT_LABELS[traitPick.value.type]} 再提升 2%。`
    );

    const nextTier = techniqueTierForLevel(
      currentTechnique.grade,
      currentTechnique.level
    );

    if (previousTier !== nextTier) {
      events.push(
        `${currentTechnique.name} 从 ${previousTier} 突破到 ${nextTier}。`
      );
    }
  }

  if (currentTechnique.level >= config.levelCap) {
    currentTechnique = {
      ...currentTechnique,
      experience: 0,
    };
  }

  return {
    technique: currentTechnique,
    remainingExperience,
    seed: currentSeed,
    events,
  };
}
