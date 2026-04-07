import type {
  AiStrategyType,
  BaseAttributes,
  RealmName,
  TechniqueGrade,
  TechniqueTier,
  TraitType,
} from "@/domain/types";
import {
  AI_STRATEGY_TYPES,
  REALM_NAMES,
  TECHNIQUE_GRADES,
  TECHNIQUE_TIERS,
  TRAIT_TYPES,
} from "@/domain/types";

export const BATTLE_ACTION_THRESHOLD = 10_000;
export const COMBATANT_TECHNIQUE_SLOTS = 3;
export const DEFAULT_STAGE_BATTLES = 20;
export const INITIAL_LIBRARY_SIZE = 32;
export const INITIAL_TECHNIQUE_TRAIT_VALUE = 0.02;
export const TECHNIQUE_LEVEL_INCREMENT = 0.02;

export const DEFAULT_ATTRIBUTES: BaseAttributes = {
  maxHp: 0,
  attack: 0,
  defense: 0,
  critChance: 0,
  critDamage: 0,
  hit: 0,
  dodge: 0,
  speed: 0,
  armorBreak: 0,
  lifeSteal: 0,
  reflect: 0,
};

export const TRAIT_LABELS: Record<TraitType, string> = {
  maxHp: "生命",
  attack: "攻击",
  defense: "防御",
  critChance: "暴击率",
  critDamage: "暴击伤害",
  hit: "命中",
  dodge: "闪避",
  speed: "速度",
  armorBreak: "破防",
  lifeSteal: "吸血",
  reflect: "反伤",
};

export const REALM_LABELS: Record<RealmName, string> = {
  炼气: "炼气期",
  筑基: "筑基期",
  金丹: "金丹期",
  元婴: "元婴期",
};

export const AI_STRATEGY_LABELS: Record<AiStrategyType, string> = {
  berserker: "莽夫流",
  guardian: "乌龟流",
  gambler: "暴击赌狗流",
  balanced: "均衡流",
  gradeChaser: "品级狂热者",
  drainer: "藏书阁苟道流",
};

export const AI_STRATEGY_SUMMARY: Record<AiStrategyType, string> = {
  berserker: "攻击词条优先，见到高输出功法就换。",
  guardian: "生命和防御优先，靠高坦度和反伤拖死对手。",
  gambler: "只相信暴击与暴伤，胜负全看脸。",
  balanced: "平均培养 3 本功法，稳定但不偏科。",
  gradeChaser: "无脑追高品级，后期成长最凶。",
  drainer: "闪避和吸血优先，慢慢恶心对手。",
};

export const TECHNIQUE_GRADE_CONFIG: Record<
  TechniqueGrade,
  {
    readonly levelCap: number;
    readonly traitCount: number;
    readonly expPerLevel: number;
    readonly tierThresholds: Record<Exclude<TechniqueTier, "入门">, number>;
  }
> = {
  黄: {
    levelCap: 6,
    traitCount: 1,
    expPerLevel: 50,
    tierThresholds: { 小成: 2, 大成: 4, 圆满: 6 },
  },
  玄: {
    levelCap: 8,
    traitCount: 2,
    expPerLevel: 50,
    tierThresholds: { 小成: 3, 大成: 5, 圆满: 7 },
  },
  地: {
    levelCap: 10,
    traitCount: 2,
    expPerLevel: 80,
    tierThresholds: { 小成: 3, 大成: 6, 圆满: 9 },
  },
  天: {
    levelCap: 12,
    traitCount: 3,
    expPerLevel: 80,
    tierThresholds: { 小成: 4, 大成: 7, 圆满: 10 },
  },
  荒: {
    levelCap: 14,
    traitCount: 4,
    expPerLevel: 120,
    tierThresholds: { 小成: 4, 大成: 8, 圆满: 12 },
  },
  洪: {
    levelCap: 16,
    traitCount: 4,
    expPerLevel: 120,
    tierThresholds: { 小成: 5, 大成: 9, 圆满: 13 },
  },
  宙: {
    levelCap: 18,
    traitCount: 5,
    expPerLevel: 150,
    tierThresholds: { 小成: 5, 大成: 10, 圆满: 15 },
  },
  宇: {
    levelCap: 20,
    traitCount: 6,
    expPerLevel: 150,
    tierThresholds: { 小成: 6, 大成: 11, 圆满: 16 },
  },
};

export const TECHNIQUE_TIER_MULTIPLIER: Record<TechniqueTier, number> = {
  入门: 1,
  小成: 1.05,
  大成: 1.1,
  圆满: 1.15,
};

export const GRADE_EXPERIENCE_REWARD: Record<TechniqueGrade, number> = {
  黄: 50,
  玄: 80,
  地: 100,
  天: 120,
  荒: 140,
  洪: 160,
  宙: 180,
  宇: 200,
};

export const REALM_EXPERIENCE_REWARD: Record<RealmName, number> = {
  炼气: 60,
  筑基: 120,
  金丹: 180,
  元婴: 240,
};

export const GRADE_RANK: Record<TechniqueGrade, number> = TECHNIQUE_GRADES.reduce(
  (record, grade, index) => {
    record[grade] = index;
    return record;
  },
  {} as Record<TechniqueGrade, number>
);

export const TIER_RANK: Record<TechniqueTier, number> = TECHNIQUE_TIERS.reduce(
  (record, tier, index) => {
    record[tier] = index;
    return record;
  },
  {} as Record<TechniqueTier, number>
);

export const REALM_RANK: Record<RealmName, number> = REALM_NAMES.reduce(
  (record, realm, index) => {
    record[realm] = index;
    return record;
  },
  {} as Record<RealmName, number>
);

export const AI_STRATEGY_RANK: Record<AiStrategyType, number> =
  AI_STRATEGY_TYPES.reduce(
    (record, strategy, index) => {
      record[strategy] = index;
      return record;
    },
    {} as Record<AiStrategyType, number>
  );

export const GENERAL_GRADE_WEIGHTS: Record<TechniqueGrade, number> = {
  黄: 28,
  玄: 22,
  地: 16,
  天: 12,
  荒: 9,
  洪: 6,
  宙: 4,
  宇: 3,
};

export const RESPAWN_GRADE_WEIGHTS: Record<
  RealmName,
  Record<TechniqueGrade, number>
> = {
  炼气: { 黄: 40, 玄: 32, 地: 18, 天: 10, 荒: 0, 洪: 0, 宙: 0, 宇: 0 },
  筑基: { 黄: 0, 玄: 20, 地: 28, 天: 24, 荒: 16, 洪: 12, 宙: 0, 宇: 0 },
  金丹: { 黄: 0, 玄: 0, 地: 16, 天: 20, 荒: 22, 洪: 20, 宙: 14, 宇: 8 },
  元婴: { 黄: 0, 玄: 0, 地: 8, 天: 12, 荒: 18, 洪: 22, 宙: 20, 宇: 20 },
};

export const HIGH_GRADE_REWARD_THRESHOLD: TechniqueGrade = "天";

export const CHARACTER_EXPERIENCE_RATIO = 0.4;
export const MIN_DAMAGE = 5;
export const MAX_DAMAGE_REDUCTION = 0.5;
export const MAX_FINAL_SPEED = 50;

export const TECHNIQUE_GENERATION_TRAITS = [...TRAIT_TYPES];

export function createEmptyGradeCounts(): Record<TechniqueGrade, number> {
  return TECHNIQUE_GRADES.reduce(
    (record, grade) => {
      record[grade] = 0;
      return record;
    },
    {} as Record<TechniqueGrade, number>
  );
}

export function createEmptyTraitValues(): Record<TraitType, number> {
  return TRAIT_TYPES.reduce(
    (record, trait) => {
      record[trait] = 0;
      return record;
    },
    {} as Record<TraitType, number>
  );
}

export function characterExpRequired(level: number): number {
  return 50 * level + 50;
}
