import { describe, expect, it } from "vitest";

import {
  advanceSimulation,
  createInitialSimulation,
} from "@/domain/simulation";

describe("simulation", () => {
  it("creates a running stage with an initial battle", () => {
    const simulation = createInitialSimulation(123, 3);

    expect(simulation.status).toBe("running");
    expect(simulation.combatants.length).toBeGreaterThan(1);
    expect(simulation.library.techniques.length).toBeGreaterThan(0);
    expect(simulation.currentBattle.status).toBe("active");
  });

  it("eventually completes the configured stage length", () => {
    let simulation = createInitialSimulation(456, 2);
    let safety = 0;

    while (simulation.status !== "completed" && safety < 500) {
      simulation = advanceSimulation(simulation);
      safety += 1;
    }

    expect(simulation.status).toBe("completed");
    expect(simulation.stats.completedBattles).toBe(2);
    expect(simulation.stats.recentResults.length).toBe(2);
  });
});
