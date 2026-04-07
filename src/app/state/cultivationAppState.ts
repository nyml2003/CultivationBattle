import { createInitialSimulation, advanceSimulation } from "@/domain/simulation";

import type { AppAction, AppState } from "@/app/state/types";

export function createInitialAppState(): AppState {
  return {
    screen: "home",
    helpPage: 0,
    paused: false,
    speed: 1,
    spectatePage: "arena",
    stageLength: 20,
    toast: null,
    simulation: null,
  };
}

export function reduceAppState(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "openHelp":
      return {
        ...state,
        screen: "help",
        helpPage: 0,
        toast: null,
      };
    case "goHome":
      return {
        ...state,
        screen: "home",
        paused: false,
        toast: null,
      };
    case "startSpectating":
    case "restartStage": {
      const simulation = createInitialSimulation(action.seed, state.stageLength);

      return {
        ...state,
        screen: "spectate",
        paused: false,
        speed: 1,
        spectatePage: "arena",
        toast: null,
        simulation,
      };
    }
    case "showPlayerModeComingSoon":
      return {
        ...state,
        toast: "玩家模式首版先保留入口，占位中，当前请先体验 AI 观战。",
      };
    case "dismissToast":
      return {
        ...state,
        toast: null,
      };
    case "setHelpPage":
      return {
        ...state,
        helpPage: Math.max(0, action.page),
      };
    case "togglePause":
      if (state.screen !== "spectate" || state.simulation === null) {
        return state;
      }

      return {
        ...state,
        paused: !state.paused,
      };
    case "setSpeed":
      return {
        ...state,
        speed: action.speed,
      };
    case "setSpectatePage":
      return {
        ...state,
        spectatePage: action.page,
      };
    case "setStageLength":
      return {
        ...state,
        stageLength: action.stageLength,
      };
    case "advanceSimulation":
      if (
        state.screen !== "spectate" ||
        state.paused ||
        state.simulation === null
      ) {
        return state;
      }
      {
        const simulation = advanceSimulation(state.simulation);

        return {
          ...state,
          screen: simulation.status === "completed" ? "summary" : "spectate",
          simulation,
        };
      }
  }
}
