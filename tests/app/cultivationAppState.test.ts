import { describe, expect, it } from "vitest";

import {
  createInitialAppState,
  reduceAppState,
} from "@/app/state/cultivationAppState";

describe("cultivationAppState", () => {
  it("starts from the home screen", () => {
    const state = createInitialAppState();

    expect(state.screen).toBe("home");
    expect(state.simulation).toBeNull();
  });

  it("opens help and preserves the app shell state", () => {
    const state = reduceAppState(createInitialAppState(), { type: "openHelp" });

    expect(state.screen).toBe("help");
    expect(state.helpPage).toBe(0);
  });

  it("starts spectating with a fresh simulation", () => {
    const state = reduceAppState(createInitialAppState(), {
      type: "startSpectating",
      seed: 100,
    });

    expect(state.screen).toBe("spectate");
    expect(state.simulation).not.toBeNull();
  });

  it("moves to the summary screen after the simulation completes", () => {
    let state = reduceAppState(createInitialAppState(), {
      type: "startSpectating",
      seed: 12,
    });
    let safety = 0;

    while (state.simulation?.status !== "completed" && safety < 1_000) {
      state = reduceAppState(state, { type: "advanceSimulation" });
      safety += 1;
    }

    expect(state.screen).toBe("summary");
    expect(state.simulation?.status).toBe("completed");
  });
});
