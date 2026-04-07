import {
  AI_STRATEGY_LABELS,
  CHARACTER_EXPERIENCE_RATIO,
  characterExpRequired,
  COMBATANT_TECHNIQUE_SLOTS,
  GRADE_EXPERIENCE_REWARD,
  HIGH_GRADE_REWARD_THRESHOLD,
  REALM_EXPERIENCE_REWARD,
  REALM_LABELS,
  RESPAWN_GRADE_WEIGHTS,
} from "@/domain/constants";
import { pickOne, randomInt, weightedPick } from "@/domain/random";
import {
  cloneTechnique,
  createTechnique,
  describeTechnique,
} from "@/domain/techniques";
import type {
  AiStrategyType,
  Combatant,
  LibraryState,
  RealmName,
  Technique,
  TechniqueGrade,
} from "@/domain/types";
import { AI_STRATEGY_TYPES, TECHNIQUE_GRADES } from "@/domain/types";

const AI_PROFILES: readonly {
  readonly name: string;
  readonly title: string;
  readonly strategy: AiStrategyType;
}[] = [
  { name: "AI-莽夫", title: "焚锋散修", strategy: "berserker" },
  { name: "AI-乌龟", title: "玄甲护宗", strategy: "guardian" },
  { name: "AI-赌狗", title: "惊雷偏锋", strategy: "gambler" },
  { name: "AI-中庸", title: "云台执事", strategy: "balanced" },
  { name: "AI-品级党", title: "藏珍猎手", strategy: "gradeChaser" },
  { name: "AI-苟道", title: "伏脉老怪", strategy: "drainer" },
] as const;

const NPC_NAMES = [
  "外门傀儡",
  "山门守卫",
  "古洞游魂",
  "散修游侠",
  "荒岭凶徒",
  "遗迹残影",
  "秘境试炼者",
  "青灯道童",
];

const NPC_TITLES = [
  "破境试手",
  "旧世残魂",
  "宗门陪练",
  "秘境行脚",
  "流火山灵",
];

export function realmForLevel(level: number): RealmName {
  if (level >= 16) {
    return "元婴";
  }

  if (level >= 11) {
    return "金丹";
  }

  if (level >= 6) {
    return "筑基";
  }

  return "炼气";
}

function randomBaseAttributes(seed: number) {
  const hp = randomInt(seed, 800, 1200);
  const attack = randomInt(hp.seed, 60, 100);
  const defense = randomInt(attack.seed, 30, 60);
  const critChance = randomInt(defense.seed, 5, 10);
  const hit = randomInt(critChance.seed, 90, 100);
  const dodge = randomInt(hit.seed, 3, 8);
  const speed = randomInt(dodge.seed, 10, 25);

  return {
    seed: speed.seed,
    value: {
      maxHp: hp.value,
      attack: attack.value,
      defense: defense.value,
      critChance: critChance.value / 100,
      critDamage: 1.5,
      hit: hit.value / 100,
      dodge: dodge.value / 100,
      speed: speed.value,
      armorBreak: 0,
      lifeSteal: 0,
      reflect: 0,
    },
  };
}

function createStarterTechniques(
  seed: number,
  allowedGrades: readonly TechniqueGrade[]
) {
  let currentSeed = seed;
  const equipped: Technique[] = [];

  for (let index = 0; index < COMBATANT_TECHNIQUE_SLOTS; index += 1) {
    const result = createTechnique(currentSeed, { allowedGrades });
    currentSeed = result.seed;
    equipped.push(result.technique);
  }

  return {
    seed: currentSeed,
    techniques: equipped,
  };
}

function createCombatant(
  seed: number,
  profile: {
    readonly name: string;
    readonly title: string;
    readonly strategy: AiStrategyType;
    readonly kind: "ai" | "npc";
    readonly allowedGrades: readonly TechniqueGrade[];
  }
): { readonly combatant: Combatant; readonly seed: number } {
  const id = randomInt(seed, 100_000, 999_999);
  const attributes = randomBaseAttributes(id.seed);
  const techniques = createStarterTechniques(
    attributes.seed,
    profile.allowedGrades
  );

  return {
    seed: techniques.seed,
    combatant: {
      id: `${profile.kind}-${id.value}`,
      name: profile.name,
      title: profile.title,
      kind: profile.kind,
      strategy: profile.strategy,
      baseAttributes: attributes.value,
      level: 1,
      experience: 0,
      equippedTechniques: techniques.techniques,
    },
  };
}

export function createInitialCombatants(seed: number): {
  readonly combatants: readonly Combatant[];
  readonly seed: number;
} {
  let currentSeed = seed;
  const combatants: Combatant[] = [];

  for (const profile of AI_PROFILES) {
    const result = createCombatant(currentSeed, {
      ...profile,
      kind: "ai",
      allowedGrades: ["黄", "玄", "地", "天"],
    });
    currentSeed = result.seed;
    combatants.push(result.combatant);
  }

  for (let index = 0; index < 4; index += 1) {
    const name = pickOne(currentSeed, NPC_NAMES);
    const title = pickOne(name.seed, NPC_TITLES);
    const strategy = pickOne(title.seed, AI_STRATEGY_TYPES);
    const result = createCombatant(strategy.seed, {
      name: `${name.value}-${index + 1}`,
      title: title.value,
      strategy: strategy.value,
      kind: "npc",
      allowedGrades: ["黄", "玄", "地"],
    });

    currentSeed = result.seed;
    combatants.push(result.combatant);
  }

  return {
    combatants,
    seed: currentSeed,
  };
}

export function awardCharacterExperience(
  combatant: Combatant,
  experience: number
): Combatant {
  let nextLevel = combatant.level;
  let storedExperience = combatant.experience + experience;

  while (storedExperience >= characterExpRequired(nextLevel)) {
    storedExperience -= characterExpRequired(nextLevel);
    nextLevel += 1;
  }

  return {
    ...combatant,
    level: nextLevel,
    experience: storedExperience,
  };
}

function respawnGradeEntries(realm: RealmName) {
  return TECHNIQUE_GRADES.map((grade) => ({
    value: grade,
    weight: RESPAWN_GRADE_WEIGHTS[realm][grade],
  })).filter((entry: { readonly value: TechniqueGrade; readonly weight: number }) => {
    return entry.weight > 0;
  });
}

function cloneBlueprintForRespawn(
  seed: number,
  blueprint: Technique
) {
  return cloneTechnique(seed, blueprint);
}

export function respawnCombatant(
  seed: number,
  combatant: Combatant,
  library: LibraryState
): { readonly combatant: Combatant; readonly seed: number } {
  let currentSeed = seed;
  const respawnedTechniques: Technique[] = [];
  const realm = realmForLevel(combatant.level);
  const gradeEntries = respawnGradeEntries(realm);

  for (let index = 0; index < COMBATANT_TECHNIQUE_SLOTS; index += 1) {
    const pickedGrade = weightedPick(currentSeed, gradeEntries);
    currentSeed = pickedGrade.seed;

    const candidates = library.techniques.filter((technique) => {
      return technique.grade === pickedGrade.value;
    });

    if (candidates.length === 0) {
      const fallback = createTechnique(currentSeed, {
        allowedGrades: TECHNIQUE_GRADES.filter((grade: TechniqueGrade) => {
          return RESPAWN_GRADE_WEIGHTS[realm][grade] > 0;
        }),
      });
      currentSeed = fallback.seed;
      respawnedTechniques.push(fallback.technique);
      continue;
    }

    const blueprint = pickOne(currentSeed, candidates);
    const clone = cloneBlueprintForRespawn(blueprint.seed, blueprint.value);
    currentSeed = clone.seed;
    respawnedTechniques.push(clone.technique);
  }

  return {
    seed: currentSeed,
    combatant: {
      ...combatant,
      equippedTechniques: respawnedTechniques,
    },
  };
}

export function highestTechniqueGrade(combatant: Combatant): TechniqueGrade {
  return combatant.equippedTechniques.reduce((highest, technique) => {
    return TECHNIQUE_GRADES.indexOf(technique.grade) >
      TECHNIQUE_GRADES.indexOf(highest)
      ? technique.grade
      : highest;
  }, "黄" as TechniqueGrade);
}

export function experienceRewardForCombatant(combatant: Combatant): number {
  if (combatant.kind === "ai") {
    const grade = highestTechniqueGrade(combatant);
    return GRADE_EXPERIENCE_REWARD[grade];
  }

  const realm = realmForLevel(combatant.level);
  const highestGrade = highestTechniqueGrade(combatant);
  const bonus =
    TECHNIQUE_GRADES.indexOf(highestGrade) >=
    TECHNIQUE_GRADES.indexOf(HIGH_GRADE_REWARD_THRESHOLD)
      ? 1.2
      : 1;

  return Math.floor(REALM_EXPERIENCE_REWARD[realm] * bonus);
}

export function describeCombatant(combatant: Combatant): string {
  return `${combatant.name}·${REALM_LABELS[realmForLevel(combatant.level)]}·${AI_STRATEGY_LABELS[combatant.strategy]}`;
}

export function describeLoadout(combatant: Combatant): string {
  return combatant.equippedTechniques.map(describeTechnique).join("、");
}

export function splitRewardExperience(totalExperience: number) {
  const characterExperience = Math.floor(totalExperience * CHARACTER_EXPERIENCE_RATIO);

  return {
    characterExperience,
    techniqueExperience: totalExperience - characterExperience,
  };
}
