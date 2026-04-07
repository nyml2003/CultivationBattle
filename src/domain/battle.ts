import {
  BATTLE_ACTION_THRESHOLD,
  CHARACTER_EXPERIENCE_RATIO,
  MAX_DAMAGE_REDUCTION,
  MIN_DAMAGE,
} from "@/domain/constants";
import {
  experienceRewardForCombatant,
  realmForLevel,
} from "@/domain/combatants";
import { createId, nextRandom } from "@/domain/random";
import { resolveCombatStats } from "@/domain/stats";
import type {
  BattleLogEntry,
  BattleOutcome,
  BattleParticipant,
  BattleResolution,
  BattleState,
  Combatant,
} from "@/domain/types";

interface BattleStepResult {
  readonly battle: BattleState;
  readonly seed: number;
}

function createParticipant(combatant: Combatant): BattleParticipant {
  const effective = resolveCombatStats(combatant);

  return {
    combatantId: combatant.id,
    name: combatant.name,
    title: combatant.title,
    kind: combatant.kind,
    strategy: combatant.strategy,
    level: combatant.level,
    realm: realmForLevel(combatant.level),
    equippedTechniques: combatant.equippedTechniques,
    effective,
    currentHp: effective.maxHp,
    actionProgress: 0,
  };
}

function createLog(
  battleId: string,
  turn: number,
  index: number,
  tone: BattleLogEntry["tone"],
  message: string
): BattleLogEntry {
  return {
    id: `${battleId}-${turn}-${index}`,
    turn,
    tone,
    message,
  };
}

function addLogs(
  battle: BattleState,
  turn: number,
  entries: readonly {
    readonly tone: BattleLogEntry["tone"];
    readonly message: string;
  }[]
): readonly BattleLogEntry[] {
  return [
    ...battle.logs,
    ...entries.map((entry, index) => {
      return createLog(battle.id, turn, index, entry.tone, entry.message);
    }),
  ];
}

function pickActingSide(seed: number, battle: BattleState) {
  const leftSteps =
    (BATTLE_ACTION_THRESHOLD - battle.left.actionProgress) /
    Math.max(battle.left.effective.speed, 1);
  const rightSteps =
    (BATTLE_ACTION_THRESHOLD - battle.right.actionProgress) /
    Math.max(battle.right.effective.speed, 1);
  const advanceSteps = Math.max(1, Math.min(leftSteps, rightSteps));
  const leftProgress =
    battle.left.actionProgress + battle.left.effective.speed * advanceSteps;
  const rightProgress =
    battle.right.actionProgress + battle.right.effective.speed * advanceSteps;

  if (leftProgress > rightProgress) {
    return {
      seed,
      actingSide: "left" as const,
      leftProgress,
      rightProgress,
    };
  }

  if (rightProgress > leftProgress) {
    return {
      seed,
      actingSide: "right" as const,
      leftProgress,
      rightProgress,
    };
  }

  const tieBreak = nextRandom(seed);

  return {
    seed: tieBreak.seed,
    actingSide: tieBreak.value >= 0.5 ? ("left" as const) : ("right" as const),
    leftProgress,
    rightProgress,
  };
}

function damageReduction(attacker: BattleParticipant, defender: BattleParticipant) {
  const reduction =
    (defender.effective.defense / (defender.effective.defense + 120)) *
    (1 - attacker.effective.armorBreak);

  return Math.min(MAX_DAMAGE_REDUCTION, Math.max(0, reduction));
}

function resolveOutcome(
  leftHp: number,
  rightHp: number
): BattleOutcome | null {
  if (leftHp <= 0 && rightHp <= 0) {
    return "tie";
  }

  if (rightHp <= 0) {
    return "leftWin";
  }

  if (leftHp <= 0) {
    return "rightWin";
  }

  return null;
}

function resolutionForOutcome(
  leftCombatant: Combatant,
  rightCombatant: Combatant,
  outcome: BattleOutcome
): BattleResolution {
  if (outcome === "tie") {
    return {
      winnerId: null,
      loserId: null,
      outcome,
      totalExperience: 0,
      characterExperience: 0,
      techniqueExperience: 0,
    };
  }

  const winner = outcome === "leftWin" ? leftCombatant : rightCombatant;
  const loser = outcome === "leftWin" ? rightCombatant : leftCombatant;
  const totalExperience = experienceRewardForCombatant(loser);
  const characterExperience = Math.floor(totalExperience * CHARACTER_EXPERIENCE_RATIO);

  return {
    winnerId: winner.id,
    loserId: loser.id,
    outcome,
    totalExperience,
    characterExperience,
    techniqueExperience: totalExperience - characterExperience,
  };
}

export function createBattle(
  seed: number,
  leftCombatant: Combatant,
  rightCombatant: Combatant
): BattleStepResult {
  const id = createId(seed, "battle");
  const left = createParticipant(leftCombatant);
  const right = createParticipant(rightCombatant);

  return {
    seed: id.seed,
    battle: {
      id: id.value,
      left,
      right,
      turn: 0,
      logs: [
        createLog(
          id.value,
          0,
          0,
          "system",
          `${leftCombatant.name} 与 ${rightCombatant.name} 在斗法台相遇。`
        ),
      ],
      status: "active",
      resolution: null,
    },
  };
}

export function advanceBattle(
  seed: number,
  battle: BattleState,
  leftCombatant: Combatant,
  rightCombatant: Combatant
): BattleStepResult {
  if (battle.status === "resolved") {
    return { battle, seed };
  }

  const turn = battle.turn + 1;
  const picked = pickActingSide(seed, battle);
  const attackerSide = picked.actingSide;
  const defenderSide = picked.actingSide === "left" ? "right" : "left";
  const attacker =
    attackerSide === "left"
      ? {
          ...battle.left,
          actionProgress: picked.leftProgress,
        }
      : {
          ...battle.right,
          actionProgress: picked.rightProgress,
        };
  const defender =
    defenderSide === "left"
      ? {
          ...battle.left,
          actionProgress: picked.leftProgress,
        }
      : {
          ...battle.right,
          actionProgress: picked.rightProgress,
        };
  let currentSeed = picked.seed;
  const entries: { tone: BattleLogEntry["tone"]; message: string }[] = [
    {
      tone: "system",
      message: `${attacker.name} 行动条已满（${Math.floor(
        attacker.actionProgress
      )}/${BATTLE_ACTION_THRESHOLD}），发起攻击。`,
    },
  ];

  const hitRoll = nextRandom(currentSeed);
  currentSeed = hitRoll.seed;
  const hitChance = Math.max(
    0,
    Math.min(1, attacker.effective.hit - defender.effective.dodge)
  );

  if (hitRoll.value > hitChance) {
    entries.push({
      tone: "attack",
      message: `${defender.name} 闪避成功（有效闪避 ${Math.round(
        defender.effective.dodge * 100
      )}%），本次攻击落空。`,
    });

    const updatedBattle: BattleState = {
      ...battle,
      turn,
      left:
        attackerSide === "left"
          ? { ...attacker, actionProgress: 0 }
          : defenderSide === "left"
            ? defender
            : battle.left,
      right:
        attackerSide === "right"
          ? { ...attacker, actionProgress: 0 }
          : defenderSide === "right"
            ? defender
            : battle.right,
      logs: addLogs(battle, turn, entries),
    };

    return {
      battle: updatedBattle,
      seed: currentSeed,
    };
  }

  const reduction = damageReduction(attacker, defender);
  const rawDamage = Math.max(
    MIN_DAMAGE,
    attacker.effective.attack * (1 - reduction)
  );
  const critRoll = nextRandom(currentSeed);
  currentSeed = critRoll.seed;
  const isCrit = critRoll.value < attacker.effective.critChance;
  const finalDamage = Math.max(
    MIN_DAMAGE,
    Math.floor(rawDamage * (isCrit ? attacker.effective.critDamage : 1))
  );
  const lifesteal = Math.floor(finalDamage * attacker.effective.lifeSteal);
  const reflect =
    defender.effective.reflect > 0
      ? Math.max(1, Math.floor(finalDamage * defender.effective.reflect))
      : 0;
  const nextDefenderHp = Math.max(0, defender.currentHp - finalDamage);
  const healedHp = Math.min(
    attacker.effective.maxHp,
    attacker.currentHp + lifesteal
  );
  const nextAttackerHp = Math.max(0, healedHp - reflect);
  const leftHp =
    attackerSide === "left"
      ? nextAttackerHp
      : defenderSide === "left"
        ? nextDefenderHp
        : battle.left.currentHp;
  const rightHp =
    attackerSide === "right"
      ? nextAttackerHp
      : defenderSide === "right"
        ? nextDefenderHp
        : battle.right.currentHp;

  entries.push({
    tone: isCrit ? "crit" : "attack",
    message: `${attacker.name} 命中 ${defender.name}，基础伤害 ${Math.floor(
      rawDamage
    )}，减伤 ${Math.round(reduction * 100)}%，最终伤害 ${finalDamage}${
      isCrit ? `，暴击倍率 ${Math.round(attacker.effective.critDamage * 100)}%` : ""
    }。`,
  });

  if (lifesteal > 0) {
    entries.push({
      tone: "heal",
      message: `${attacker.name} 触发吸血，恢复 ${lifesteal} 点生命。`,
    });
  }

  if (reflect > 0) {
    entries.push({
      tone: "attack",
      message: `${defender.name} 触发反伤，回敬 ${reflect} 点伤害。`,
    });
  }

  entries.push({
    tone: "system",
    message: `${battle.left.name} 剩余生命 ${Math.floor(leftHp)}，${battle.right.name} 剩余生命 ${Math.floor(rightHp)}。`,
  });

  const outcome = resolveOutcome(leftHp, rightHp);
  const resolution =
    outcome === null
      ? null
      : resolutionForOutcome(leftCombatant, rightCombatant, outcome);

  if (resolution) {
    if (resolution.outcome === "tie") {
      entries.push({
        tone: "reward",
        message: "双方同归于尽，本场平局，无经验也无战利品。",
      });
    } else {
      const winnerName =
        resolution.outcome === "leftWin"
          ? leftCombatant.name
          : rightCombatant.name;
      const loserName =
        resolution.outcome === "leftWin"
          ? rightCombatant.name
          : leftCombatant.name;

      entries.push({
        tone: "reward",
        message: `${winnerName} 击败了 ${loserName}，获得总经验 ${resolution.totalExperience}（角色 ${resolution.characterExperience} / 功法 ${resolution.techniqueExperience}）。`,
      });
    }
  }

  const nextLeft =
    attackerSide === "left"
      ? { ...attacker, currentHp: leftHp, actionProgress: 0 }
      : defenderSide === "left"
        ? { ...defender, currentHp: leftHp }
        : battle.left;
  const nextRight =
    attackerSide === "right"
      ? { ...attacker, currentHp: rightHp, actionProgress: 0 }
      : defenderSide === "right"
        ? { ...defender, currentHp: rightHp }
        : battle.right;

  return {
    seed: currentSeed,
    battle: {
      ...battle,
      turn,
      left: nextLeft,
      right: nextRight,
      logs: addLogs(battle, turn, entries),
      status: resolution ? "resolved" : "active",
      resolution,
    },
  };
}
