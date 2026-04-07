import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { zhCN } from "@/app/content/copy";

const mockUseCultivationApp = vi.hoisted(() => vi.fn());

vi.mock("@/app/hooks/useCultivationApp", () => ({
  useCultivationApp: mockUseCultivationApp,
}));

import { App } from "@/app/shell/App";

function createMockApp(overrides: Record<string, unknown> = {}) {
  return {
    copy: zhCN,
    screen: "home",
    toast: null,
    paused: false,
    speed: 1,
    helpPage: 0,
    simulation: null,
    help: {
      sections: zhCN.help.sections.slice(0, 3),
      activePage: 0,
      totalPages: 3,
      pages: [],
    },
    spectate: null,
    summary: null,
    startSpectating: vi.fn(),
    restartStage: vi.fn(),
    openHelp: vi.fn(),
    goHome: vi.fn(),
    setHelpPage: vi.fn(),
    togglePause: vi.fn(),
    setSpeed: vi.fn(),
    showPlayerModeComingSoon: vi.fn(),
    ...overrides,
  };
}

describe("App", () => {
  beforeEach(() => {
    mockUseCultivationApp.mockReset();
  });

  it("renders the home screen", () => {
    mockUseCultivationApp.mockReturnValue(createMockApp());

    const markup = renderToStaticMarkup(<App />);

    expect(markup).toContain(zhCN.home.title);
    expect(markup).toContain(zhCN.home.primary);
    expect(markup).toContain(zhCN.home.player);
  });

  it("renders the help screen", () => {
    mockUseCultivationApp.mockReturnValue(
      createMockApp({
        screen: "help",
      })
    );

    const markup = renderToStaticMarkup(<App />);

    expect(markup).toContain(zhCN.help.title);
    expect(markup).toContain("第 1 / 3 页");
    expect(markup).toContain(zhCN.help.previous);
  });

  it("renders the spectate screen", () => {
    mockUseCultivationApp.mockReturnValue(
      createMockApp({
        screen: "spectate",
        spectate: {
          battleStatus: zhCN.spectate.running,
          stageProgress: "1 / 8",
          left: {
            name: "左修",
            title: "焚锋散修",
            hpLabel: "900 / 1000",
            hpPercent: 0.9,
            actionPercent: 0.6,
            meta: [],
            stats: [],
            techniques: [],
          },
          right: {
            name: "右修",
            title: "玄甲护宗",
            hpLabel: "1000 / 1000",
            hpPercent: 1,
            actionPercent: 0.4,
            meta: [],
            stats: [],
            techniques: [],
          },
          logs: [
            {
              id: "log-1",
              turn: 1,
              tone: "system",
              message: "左修行动条已满。",
            },
          ],
          recentResults: [],
          library: [
            { grade: "宇", label: "宇级", count: 1 },
            { grade: "黄", label: "黄级", count: 10 },
          ],
          longestStreak: "2 连胜",
        },
      })
    );

    const markup = renderToStaticMarkup(<App />);

    expect(markup).toContain(zhCN.spectate.title);
    expect(markup).toContain("左修");
    expect(markup).toContain(zhCN.spectate.currentBattle);
  });

  it("renders the summary screen", () => {
    mockUseCultivationApp.mockReturnValue(
      createMockApp({
        screen: "summary",
        summary: {
          completedBattles: 8,
          ties: 1,
          longestStreak: "3 连胜",
          leaderboard: [
            {
              id: "one",
              name: "AI-莽夫",
              title: "焚锋散修",
              wins: 4,
              level: 3,
              strategy: "莽夫流",
            },
          ],
          recentResults: [],
          library: [{ grade: "宙", label: "宙级", count: 2 }],
        },
      })
    );

    const markup = renderToStaticMarkup(<App />);

    expect(markup).toContain(zhCN.summary.title);
    expect(markup).toContain(zhCN.summary.restart);
    expect(markup).toContain("AI-莽夫");
  });
});
