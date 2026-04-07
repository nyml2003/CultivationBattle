import { allocateTechniqueExperience, chooseReplacementIndex } from "@/domain/ai";
import { advanceBattle, createBattle } from "@/domain/battle";
import {
  awardCharacterExperience,
  createInitialCombatants,
  respawnCombatant,
} from "@/domain/combatants";
import {
  createEmptyGradeCounts,
  DEFAULT_STAGE_BATTLES,
  INITIAL_LIBRARY_SIZE,
} from "@/domain/constants";
import { createId, randomInt } from "@/domain/random";
import {
  awardTechniqueExperience,
  cloneTechnique,
  createTechnique,
  describeTechnique,
  resetTechniqueForLibrary,
} from "@/domain/techniques";
import type {
  BattleLogEntry,
  BattleRecord,
  BattleState,
  Combatant,
  LibraryState,
  SimulationState,
  Technique,
} from "@/domain/types";

function createLibraryState(techniques: readonly Technique[]): LibraryState {
  const gradeCounts = createEmptyGradeCounts();

  for (const technique of techniques) {
    gradeCounts[technique.grade] += 1;
  }

  return {
    techniques,
    gradeCounts,
  };
}

function createInitialLibrary(seed: number) {
  let currentSeed = seed;
  const techniques: Technique[] = [];

  for (let index = 0; index < INITIAL_LIBRARY_SIZE; index += 1) {
    const result = createTechnique(currentSeed, {
      allowedGrades: ["黄", "玄", "地", "天"],
    });
    currentSeed = result.seed;
    techniques.push(result.technique);
  }

  return {
    seed: currentSeed,
    library: createLibraryState(techniques),
  };
}

function selectBattlePair(seed: number, combatants: readonly Combatant[]) {
  const leftResult = randomInt(seed, 0, combatants.length - 1);
  const rightRoll = randomInt(leftResult.seed, 0, combatants.length - 2);
  const rightIndex =
    rightRoll.value >= leftResult.value ? rightRoll.value + 1 : rightRoll.value;

  return {
    seed: rightRoll.seed,
    left: combatants[leftResult.value],
    right: combatants[rightIndex],
  };
}

function replaceCombatant(
  combatants: readonly Combatant[],
  updated: Combatant
): readonly Combatant[] {
  return combatants.map((combatant) => {
    return combatant.id === updated.id ? updated : combatant;
  });
}

function appendSettlementLogs(
  battle: BattleState,
  messages: readonly string[]
): BattleState {
  const extraLogs: BattleLogEntry[] = messages.map((message, index) => ({
    id: `${battle.id}-settlement-${index}`,
    turn: battle.turn + 1,
    tone: "reward",
    message,
  }));

  return {
    ...battle,
    logs: [...battle.logs, ...extraLogs],
  };
}

function addTechniquesToLibrary(
  seed: number,
  library: LibraryState,
  techniques: readonly Technique[]
) {
  let currentSeed = seed;
  const storedTechniques: Technique[] = [];

  for (const technique of techniques) {
    const reset = resetTechniqueForLibrary(currentSeed, technique);
    currentSeed = reset.seed;
    storedTechniques.push(reset.technique);
  }

  return {
    seed: currentSeed,
    library: createLibraryState([...library.techniques, ...storedTechniques]),
  };
}

function battleRecordFromState(
  seed: number,
  battle: BattleState
): { readonly record: BattleRecord; readonly seed: number } {
  const id = createId(seed, "record");
  const outcome = battle.resolution?.outcome ?? "tie";
  const winnerName =
    outcome === "leftWin"
      ? battle.left.name
      : outcome === "rightWin"
        ? battle.right.name
        : "平局";
  const loserName =
    outcome === "leftWin"
      ? battle.right.name
      : outcome === "rightWin"
        ? battle.left.name
        : "双方";

  return {
    seed: id.seed,
    record: {
      id: id.value,
      winnerName,
      loserName,
      outcome,
      totalExperience: battle.resolution?.totalExperience ?? 0,
    },
  };
}

function settleVictory(
  seed: number,
  winner: Combatant,
  loser: Combatant,
  library: LibraryState,
  techniqueExperience: number,
  characterExperience: number
) {
  let currentSeed = seed;
  let currentWinner = awardCharacterExperience(winner, characterExperience);
  let currentLibrary = library;
  const equipped = [...currentWinner.equippedTechniques];
  const settlementMessages: string[] = [];

  if (currentWinner.level > winner.level) {
    settlementMessages.push(
      `${winner.name} 角色等级从 ${winner.level} 提升至 ${currentWinner.level}。`
    );
  } else {
    settlementMessages.push(
      `${winner.name} 获得 ${characterExperience} 点角色经验，当前累积 ${currentWinner.experience}/${50 * currentWinner.level + 50}。`
    );
  }

  settlementMessages.push(
    `${winner.name} 夺取了 ${loser.name} 的功法：${loser.equippedTechniques
      .map(describeTechnique)
      .join("、")}。`
  );

  const rejectedOrDropped: Technique[] = [];

  for (const loot of loser.equippedTechniques) {
    const clonedLoot = cloneTechnique(currentSeed, loot);
    currentSeed = clonedLoot.seed;
    const replacementIndex = chooseReplacementIndex(
      currentWinner.strategy,
      equipped,
      clonedLoot.technique
    );

    if (replacementIndex === null) {
      rejectedOrDropped.push(clonedLoot.technique);
      settlementMessages.push(
        `${winner.name} 未收下 ${describeTechnique(clonedLoot.technique)}，转入藏书阁。`
      );
      continue;
    }

    const dropped = equipped[replacementIndex];
    equipped[replacementIndex] = clonedLoot.technique;
    rejectedOrDropped.push(dropped);
    settlementMessages.push(
      `${winner.name} 用 ${describeTechnique(clonedLoot.technique)} 替换 ${describeTechnique(
        dropped
      )}。`
    );
  }

  const libraryAfterDrops = addTechniquesToLibrary(
    currentSeed,
    currentLibrary,
    rejectedOrDropped
  );
  currentSeed = libraryAfterDrops.seed;
  currentLibrary = libraryAfterDrops.library;

  const allocations = allocateTechniqueExperience(
    currentWinner.strategy,
    equipped,
    techniqueExperience
  );

  for (const allocation of allocations) {
    if (allocation.amount <= 0) {
      continue;
    }

    const technique = equipped[allocation.index];
    const progress = awardTechniqueExperience(
      currentSeed,
      technique,
      allocation.amount
    );

    currentSeed = progress.seed;
    equipped[allocation.index] = progress.technique;
    settlementMessages.push(
      `${winner.name} 将 ${allocation.amount} 点功法经验投入 ${progress.technique.name}。`
    );
    settlementMessages.push(...progress.events);
  }

  currentWinner = {
    ...currentWinner,
    equippedTechniques: equipped,
  };

  const respawnedLoser = respawnCombatant(currentSeed, loser, currentLibrary);
  currentSeed = respawnedLoser.seed;
  settlementMessages.push(
    `${loser.name} 复活后重新装备：${respawnedLoser.combatant.equippedTechniques
      .map(describeTechnique)
      .join("、")}。`
  );

  return {
    seed: currentSeed,
    winner: currentWinner,
    loser: respawnedLoser.combatant,
    library: currentLibrary,
    messages: settlementMessages,
  };
}

function settleTie(
  seed: number,
  left: Combatant,
  right: Combatant,
  library: LibraryState
) {
  const leftRespawn = respawnCombatant(seed, left, library);
  const rightRespawn = respawnCombatant(leftRespawn.seed, right, library);

  return {
    seed: rightRespawn.seed,
    left: leftRespawn.combatant,
    right: rightRespawn.combatant,
    library,
    messages: [
      `${left.name} 与 ${right.name} 同归于尽，二者都从藏书阁中重整功法。`,
    ],
  };
}

function settleResolvedBattle(state: SimulationState): SimulationState {
  const resolution = state.currentBattle.resolution;

  if (!resolution) {
    return state;
  }

  const leftCombatant = state.combatants.find((combatant) => {
    return combatant.id === state.currentBattle.left.combatantId;
  });
  const rightCombatant = state.combatants.find((combatant) => {
    return combatant.id === state.currentBattle.right.combatantId;
  });

  if (!leftCombatant || !rightCombatant) {
    return state;
  }

  let currentSeed = state.seed;
  let currentCombatants = state.combatants;
  let currentLibrary = state.library;
  let settlementMessages: readonly string[] = [];

  if (resolution.outcome === "tie") {
    const settled = settleTie(
      currentSeed,
      leftCombatant,
      rightCombatant,
      currentLibrary
    );

    currentSeed = settled.seed;
    currentLibrary = settled.library;
    currentCombatants = replaceCombatant(currentCombatants, settled.left);
    currentCombatants = replaceCombatant(currentCombatants, settled.right);
    settlementMessages = settled.messages;
  } else {
    const winner =
      resolution.winnerId === leftCombatant.id ? leftCombatant : rightCombatant;
    const loser =
      resolution.loserId === leftCombatant.id ? leftCombatant : rightCombatant;
    const settled = settleVictory(
      currentSeed,
      winner,
      loser,
      currentLibrary,
      resolution.techniqueExperience,
      resolution.characterExperience
    );

    currentSeed = settled.seed;
    currentLibrary = settled.library;
    currentCombatants = replaceCombatant(currentCombatants, settled.winner);
    currentCombatants = replaceCombatant(currentCombatants, settled.loser);
    settlementMessages = settled.messages;
  }

  const battleRecord = battleRecordFromState(currentSeed, state.currentBattle);
  currentSeed = battleRecord.seed;
  const previousWins =
    resolution.winnerId === null
      ? 0
      : (state.stats.winsByCombatant[resolution.winnerId] ?? 0) + 1;
  const currentStreak =
    resolution.winnerId !== null &&
    state.stats.currentStreak.combatantId === resolution.winnerId
      ? {
          combatantId: resolution.winnerId,
          count: state.stats.currentStreak.count + 1,
        }
      : resolution.winnerId === null
        ? {
            combatantId: null,
            count: 0,
          }
        : {
            combatantId: resolution.winnerId,
            count: 1,
          };
  const bestStreak =
    currentStreak.count > state.stats.bestStreak.count
      ? currentStreak
      : state.stats.bestStreak;

  return {
    ...state,
    seed: currentSeed,
    combatants: currentCombatants,
    library: currentLibrary,
    currentBattle: appendSettlementLogs(state.currentBattle, settlementMessages),
    currentBattleSettled: true,
    status:
      state.stats.completedBattles + 1 >= state.maxBattles
        ? "completed"
        : "running",
    stats: {
      completedBattles: state.stats.completedBattles + 1,
      ties: state.stats.ties + (resolution.outcome === "tie" ? 1 : 0),
      winsByCombatant:
        resolution.winnerId === null
          ? state.stats.winsByCombatant
          : {
              ...state.stats.winsByCombatant,
              [resolution.winnerId]: previousWins,
            },
      currentStreak,
      bestStreak,
      recentResults: [...state.stats.recentResults, battleRecord.record].slice(-6),
    },
  };
}

function createNextBattle(state: SimulationState): SimulationState {
  const selected = selectBattlePair(state.seed, state.combatants);
  const battle = createBattle(selected.seed, selected.left, selected.right);

  return {
    ...state,
    seed: battle.seed,
    currentBattle: battle.battle,
    currentBattleSettled: false,
  };
}

export function createInitialSimulation(
  seed: number,
  maxBattles = DEFAULT_STAGE_BATTLES
): SimulationState {
  const seededId = createId(seed, "stage");
  const initialCombatants = createInitialCombatants(seededId.seed);
  const initialLibrary = createInitialLibrary(initialCombatants.seed);
  const selected = selectBattlePair(initialLibrary.seed, initialCombatants.combatants);
  const battle = createBattle(selected.seed, selected.left, selected.right);

  return {
    seed: battle.seed,
    maxBattles,
    combatants: initialCombatants.combatants,
    library: initialLibrary.library,
    currentBattle: battle.battle,
    currentBattleSettled: false,
    status: "running",
    stats: {
      completedBattles: 0,
      ties: 0,
      winsByCombatant: {},
      currentStreak: {
        combatantId: null,
        count: 0,
      },
      bestStreak: {
        combatantId: null,
        count: 0,
      },
      recentResults: [],
    },
  };
}

export function advanceSimulation(state: SimulationState): SimulationState {
  if (state.status === "completed") {
    return state;
  }

  if (state.currentBattle.status === "resolved") {
    return state.currentBattleSettled ? createNextBattle(state) : settleResolvedBattle(state);
  }

  const leftCombatant = state.combatants.find((combatant) => {
    return combatant.id === state.currentBattle.left.combatantId;
  });
  const rightCombatant = state.combatants.find((combatant) => {
    return combatant.id === state.currentBattle.right.combatantId;
  });

  if (!leftCombatant || !rightCombatant) {
    return state;
  }

  const stepped = advanceBattle(
    state.seed,
    state.currentBattle,
    leftCombatant,
    rightCombatant
  );
  const nextState = {
    ...state,
    seed: stepped.seed,
    currentBattle: stepped.battle,
  };

  return stepped.battle.status === "resolved"
    ? settleResolvedBattle(nextState)
    : nextState;
}
