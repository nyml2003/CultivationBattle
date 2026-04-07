import type { SimulationState } from "@/domain/types";

export const APP_SCREENS = ["home", "help", "spectate", "summary"] as const;
export const SPECTATE_SPEEDS = [1, 2, 4] as const;
export const SPECTATE_PAGES = ["arena", "report", "library"] as const;
export const STAGE_LENGTH_OPTIONS = [10, 20, 50] as const;

export type AppScreen = (typeof APP_SCREENS)[number];
export type SpectateSpeed = (typeof SPECTATE_SPEEDS)[number];
export type SpectatePage = (typeof SPECTATE_PAGES)[number];
export type StageLengthOption = (typeof STAGE_LENGTH_OPTIONS)[number];

export interface AppState {
  readonly screen: AppScreen;
  readonly helpPage: number;
  readonly paused: boolean;
  readonly speed: SpectateSpeed;
  readonly spectatePage: SpectatePage;
  readonly stageLength: StageLengthOption;
  readonly toast: string | null;
  readonly simulation: SimulationState | null;
}

export type AppAction =
  | { readonly type: "openHelp" }
  | { readonly type: "goHome" }
  | { readonly type: "startSpectating"; readonly seed: number }
  | { readonly type: "restartStage"; readonly seed: number }
  | { readonly type: "showPlayerModeComingSoon" }
  | { readonly type: "dismissToast" }
  | { readonly type: "setHelpPage"; readonly page: number }
  | { readonly type: "togglePause" }
  | { readonly type: "setSpeed"; readonly speed: SpectateSpeed }
  | { readonly type: "setSpectatePage"; readonly page: SpectatePage }
  | { readonly type: "setStageLength"; readonly stageLength: StageLengthOption }
  | { readonly type: "advanceSimulation" };
