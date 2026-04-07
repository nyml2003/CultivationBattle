import { useEffect, useReducer } from "react";

import { zhCN } from "@/app/content/copy";
import { useSimulationLoop } from "@/app/hooks/useSimulationLoop";
import {
  createInitialAppState,
  reduceAppState,
} from "@/app/state/cultivationAppState";
import { buildAppViewModel } from "@/app/state/cultivationAppViewModel";
import type {
  SpectatePage,
  SpectateSpeed,
  StageLengthOption,
} from "@/app/state/types";

export function useCultivationApp() {
  const [state, dispatch] = useReducer(reduceAppState, undefined, createInitialAppState);
  const viewModel = buildAppViewModel(state);

  useSimulationLoop({
    enabled: state.screen === "spectate" && !state.paused && state.simulation !== null,
    speed: state.speed,
    onAdvance: () => {
      dispatch({ type: "advanceSimulation" });
    },
  });

  useEffect(() => {
    if (state.toast === null) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      dispatch({ type: "dismissToast" });
    }, 2800);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [state.toast]);

  return {
    ...viewModel,
    helpPage: state.helpPage,
    simulation: state.simulation,
    startSpectating: () => {
      dispatch({ type: "startSpectating", seed: Date.now() });
    },
    restartStage: () => {
      dispatch({ type: "restartStage", seed: Date.now() });
    },
    openHelp: () => {
      dispatch({ type: "openHelp" });
    },
    goHome: () => {
      dispatch({ type: "goHome" });
    },
    setHelpPage: (page: number) => {
      dispatch({ type: "setHelpPage", page });
    },
    togglePause: () => {
      dispatch({ type: "togglePause" });
    },
    setSpeed: (speed: SpectateSpeed) => {
      dispatch({ type: "setSpeed", speed });
    },
    setSpectatePage: (page: SpectatePage) => {
      dispatch({ type: "setSpectatePage", page });
    },
    setStageLength: (stageLength: StageLengthOption) => {
      dispatch({ type: "setStageLength", stageLength });
    },
    showPlayerModeComingSoon: () => {
      dispatch({ type: "showPlayerModeComingSoon" });
    },
    labels: zhCN,
  };
}
