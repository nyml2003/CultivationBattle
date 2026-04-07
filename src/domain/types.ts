export const TRAIT_TYPES = [
  "maxHp",
  "attack",
  "defense",
  "critChance",
  "critDamage",
  "hit",
  "dodge",
  "speed",
  "armorBreak",
  "lifeSteal",
  "reflect",
] as const;

export const TECHNIQUE_GRADES = [
  "黄",
  "玄",
  "地",
  "天",
  "荒",
  "洪",
  "宙",
  "宇",
] as const;

export const TECHNIQUE_TIERS = ["入门", "小成", "大成", "圆满"] as const;

export const REALM_NAMES = ["炼气", "筑基", "金丹", "元婴"] as const;

export const AI_STRATEGY_TYPES = [
  "berserker",
  "guardian",
  "gambler",
  "balanced",
  "gradeChaser",
  "drainer",
] as const;

export type TraitType = (typeof TRAIT_TYPES)[number];
export type TechniqueGrade = (typeof TECHNIQUE_GRADES)[number];
export type TechniqueTier = (typeof TECHNIQUE_TIERS)[number];
export type RealmName = (typeof REALM_NAMES)[number];
export type AiStrategyType = (typeof AI_STRATEGY_TYPES)[number];

export type CombatantKind = "ai" | "npc";
export type BattleOutcome = "leftWin" | "rightWin" | "tie";
export type BattleStatus = "active" | "resolved";
export type SimulationStatus = "running" | "completed";

export interface BaseAttributes {
  readonly maxHp: number;
  readonly attack: number;
  readonly defense: number;
  readonly critChance: number;
  readonly critDamage: number;
  readonly hit: number;
  readonly dodge: number;
  readonly speed: number;
  readonly armorBreak: number;
  readonly lifeSteal: number;
  readonly reflect: number;
}

export interface TechniqueTrait {
  readonly type: TraitType;
  readonly value: number;
}

export interface Technique {
  readonly id: string;
  readonly name: string;
  readonly grade: TechniqueGrade;
  readonly level: number;
  readonly experience: number;
  readonly traits: readonly TechniqueTrait[];
}

export interface Combatant {
  readonly id: string;
  readonly name: string;
  readonly title: string;
  readonly kind: CombatantKind;
  readonly strategy: AiStrategyType;
  readonly baseAttributes: BaseAttributes;
  readonly level: number;
  readonly experience: number;
  readonly equippedTechniques: readonly Technique[];
}

export type EffectiveAttributes = BaseAttributes;

export interface BattleParticipant {
  readonly combatantId: string;
  readonly name: string;
  readonly title: string;
  readonly kind: CombatantKind;
  readonly strategy: AiStrategyType;
  readonly level: number;
  readonly realm: RealmName;
  readonly equippedTechniques: readonly Technique[];
  readonly effective: EffectiveAttributes;
  readonly currentHp: number;
  readonly actionProgress: number;
}

export interface BattleLogEntry {
  readonly id: string;
  readonly turn: number;
  readonly tone: "system" | "attack" | "crit" | "heal" | "reward";
  readonly message: string;
}

export interface BattleResolution {
  readonly winnerId: string | null;
  readonly loserId: string | null;
  readonly outcome: BattleOutcome;
  readonly totalExperience: number;
  readonly characterExperience: number;
  readonly techniqueExperience: number;
}

export interface BattleState {
  readonly id: string;
  readonly left: BattleParticipant;
  readonly right: BattleParticipant;
  readonly turn: number;
  readonly logs: readonly BattleLogEntry[];
  readonly status: BattleStatus;
  readonly resolution: BattleResolution | null;
}

export interface LibraryState {
  readonly techniques: readonly Technique[];
  readonly gradeCounts: Record<TechniqueGrade, number>;
}

export interface BattleRecord {
  readonly id: string;
  readonly winnerName: string;
  readonly loserName: string;
  readonly outcome: BattleOutcome;
  readonly totalExperience: number;
}

export interface WinStreak {
  readonly combatantId: string | null;
  readonly count: number;
}

export interface StageStats {
  readonly completedBattles: number;
  readonly ties: number;
  readonly winsByCombatant: Record<string, number>;
  readonly currentStreak: WinStreak;
  readonly bestStreak: WinStreak;
  readonly recentResults: readonly BattleRecord[];
}

export interface SimulationState {
  readonly seed: number;
  readonly maxBattles: number;
  readonly combatants: readonly Combatant[];
  readonly library: LibraryState;
  readonly currentBattle: BattleState;
  readonly currentBattleSettled: boolean;
  readonly status: SimulationStatus;
  readonly stats: StageStats;
}
