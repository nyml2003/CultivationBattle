import { useEffect, useEffectEvent } from "react";

import type { SpectateSpeed } from "@/app/state/types";

const ACTIONS_PER_SECOND: Record<SpectateSpeed, number> = {
  1: 6,
  2: 12,
  4: 24,
};

interface UseSimulationLoopOptions {
  readonly enabled: boolean;
  readonly speed: SpectateSpeed;
  readonly onAdvance: () => void;
}

export function useSimulationLoop(options: UseSimulationLoopOptions) {
  const handleAdvance = useEffectEvent(() => {
    options.onAdvance();
  });

  useEffect(() => {
    if (!options.enabled) {
      return;
    }

    let frameId = 0;
    let lastTimestamp = performance.now();
    let accumulated = 0;
    const interval = 1000 / ACTIONS_PER_SECOND[options.speed];

    const tick = (timestamp: number) => {
      accumulated += timestamp - lastTimestamp;
      lastTimestamp = timestamp;

      while (accumulated >= interval) {
        handleAdvance();
        accumulated -= interval;
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [handleAdvance, options.enabled, options.speed]);
}
