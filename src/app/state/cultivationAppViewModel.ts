import { HELP_SECTIONS_PER_PAGE, zhCN } from "@/app/content/copy";
import {
  AI_STRATEGY_LABELS,
  REALM_LABELS,
} from "@/domain/constants";
import { describeTechniqueTraits, techniqueTierForLevel } from "@/domain/techniques";
import type { BattleParticipant, Combatant, Technique } from "@/domain/types";
import { TECHNIQUE_GRADES } from "@/domain/types";

import type { AppState } from "@/app/state/types";

function formatPercent(value: number): string {
  return `${Math.round(value * 100)}%`;
}

function formatCompactValue(value: number): string {
  return Number.isInteger(value) ? `${value}` : value.toFixed(1);
}

function paginateHelpSections() {
  const pages = [];

  for (
    let index = 0;
    index < zhCN.help.sections.length;
    index += HELP_SECTIONS_PER_PAGE
  ) {
    pages.push(zhCN.help.sections.slice(index, index + HELP_SECTIONS_PER_PAGE));
  }

  return pages;
}

function buildTechniqueCard(technique: Technique) {
  return {
    id: technique.id,
    title: `${technique.grade}级·${technique.name}`,
    subtitle: `${technique.level} 级 / ${techniqueTierForLevel(
      technique.grade,
      technique.level
    )}`,
    description: describeTechniqueTraits(technique),
  };
}

function buildParticipantCard(participant: BattleParticipant) {
  return {
    id: participant.combatantId,
    name: participant.name,
    title: participant.title,
    hpLabel: `${Math.floor(participant.currentHp)} / ${Math.floor(
      participant.effective.maxHp
    )}`,
    hpPercent: Math.max(
      0,
      Math.min(1, participant.currentHp / participant.effective.maxHp)
    ),
    actionPercent: Math.max(
      0,
      Math.min(1, participant.actionProgress / 10_000)
    ),
    meta: [
      {
        label: zhCN.stats.level,
        value: `${participant.level}`,
      },
      {
        label: zhCN.stats.realm,
        value: REALM_LABELS[participant.realm],
      },
      {
        label: zhCN.stats.strategy,
        value: AI_STRATEGY_LABELS[participant.strategy],
      },
    ],
    stats: [
      { label: zhCN.stats.attack, value: formatCompactValue(participant.effective.attack) },
      { label: zhCN.stats.defense, value: formatCompactValue(participant.effective.defense) },
      { label: zhCN.stats.speed, value: formatCompactValue(participant.effective.speed) },
      { label: zhCN.stats.crit, value: formatPercent(participant.effective.critChance) },
      { label: zhCN.stats.hit, value: formatPercent(participant.effective.hit) },
      { label: zhCN.stats.dodge, value: formatPercent(participant.effective.dodge) },
    ],
    techniques: participant.equippedTechniques.map(buildTechniqueCard),
  };
}

function winsForCombatant(state: AppState, combatantId: string): number {
  return state.simulation?.stats.winsByCombatant[combatantId] ?? 0;
}

function buildLeaderboard(state: AppState, combatants: readonly Combatant[]) {
  return [...combatants]
    .sort((left, right) => {
      const leftWins = winsForCombatant(state, left.id);
      const rightWins = winsForCombatant(state, right.id);

      if (rightWins !== leftWins) {
        return rightWins - leftWins;
      }

      return right.level - left.level;
    })
    .map((combatant) => ({
      id: combatant.id,
      name: combatant.name,
      title: combatant.title,
      wins: winsForCombatant(state, combatant.id),
      level: combatant.level,
      strategy: AI_STRATEGY_LABELS[combatant.strategy],
    }));
}

function buildLibrarySummary(state: AppState) {
  const library = state.simulation?.library;

  if (!library) {
    return [];
  }

  return [...TECHNIQUE_GRADES]
    .reverse()
    .map((grade) => ({
      grade,
      label: `${grade}级`,
      count: library.gradeCounts[grade],
    }));
}

export function buildAppViewModel(state: AppState) {
  const helpPages = paginateHelpSections();
  const totalHelpPages = Math.max(helpPages.length, 1);
  const activeHelpPage = Math.min(state.helpPage, totalHelpPages - 1);
  const simulation = state.simulation;
  const currentBattle = simulation?.currentBattle;

  return {
    copy: zhCN,
    screen: state.screen,
    toast: state.toast,
    paused: state.paused,
    speed: state.speed,
    help: {
      pages: helpPages,
      activePage: activeHelpPage,
      totalPages: totalHelpPages,
      sections: helpPages[activeHelpPage] ?? [],
    },
    spectate: simulation && currentBattle
      ? {
          stageProgress: `${simulation.stats.completedBattles} / ${simulation.maxBattles}`,
          battleStatus: state.paused
            ? zhCN.spectate.paused
            : zhCN.spectate.running,
          left: buildParticipantCard(currentBattle.left),
          right: buildParticipantCard(currentBattle.right),
          logs: currentBattle.logs,
          recentResults: simulation.stats.recentResults,
          library: buildLibrarySummary(state),
          longestStreak:
            simulation.stats.bestStreak.combatantId === null
              ? "暂无"
              : `${simulation.stats.bestStreak.count} 连胜`,
        }
      : null,
    summary: simulation
      ? {
          completedBattles: simulation.stats.completedBattles,
          ties: simulation.stats.ties,
          longestStreak:
            simulation.stats.bestStreak.combatantId === null
              ? "暂无"
              : `${simulation.stats.bestStreak.count} 连胜`,
          leaderboard: buildLeaderboard(state, simulation.combatants),
          recentResults: simulation.stats.recentResults,
          library: buildLibrarySummary(state),
        }
      : null,
  };
}
