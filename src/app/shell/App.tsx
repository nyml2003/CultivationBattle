import "@/app/shell/App.css";

import { useCultivationApp } from "@/app/hooks/useCultivationApp";
import {
  HelpScreen,
  HomeScreen,
  SpectateScreen,
  SummaryScreen,
} from "@/app/shell/screens";

export function App() {
  const app = useCultivationApp();

  return (
    <div className="app-root" data-testid="app-root">
      <div className="app-orb app-orb--gold" />
      <div className="app-orb app-orb--jade" />

      {app.screen === "home" ? (
        <HomeScreen
          eyebrow={app.copy.home.eyebrow}
          title={app.copy.home.title}
          subtitle={app.copy.home.subtitle}
          bullets={app.copy.home.bullets}
          primary={app.copy.home.primary}
          secondary={app.copy.home.secondary}
          player={app.copy.home.player}
          playerHint={app.copy.home.playerHint}
          onStart={app.startSpectating}
          onHelp={app.openHelp}
          onPlayerMode={app.showPlayerModeComingSoon}
        />
      ) : null}

      {app.screen === "help" ? (
        <HelpScreen
          eyebrow={app.copy.help.eyebrow}
          title={app.copy.help.title}
          subtitle={app.copy.help.subtitle}
          sections={app.help.sections}
          pageLabel={`第 ${app.help.activePage + 1} / ${app.help.totalPages} 页`}
          previous={app.copy.help.previous}
          next={app.copy.help.next}
          start={app.copy.help.start}
          home={app.copy.help.home}
          onPrevious={() => app.setHelpPage(app.help.activePage - 1)}
          onNext={() => app.setHelpPage(app.help.activePage + 1)}
          onStart={app.startSpectating}
          onHome={app.goHome}
        />
      ) : null}

      {app.screen === "spectate" && app.spectate !== null ? (
        <SpectateScreen
          eyebrow={app.copy.spectate.eyebrow}
          title={app.copy.spectate.title}
          subtitle={app.copy.spectate.subtitle}
          battleStatus={app.spectate.battleStatus}
          paused={app.paused}
          stageLabel={app.spectate.stageProgress}
          stageHint={app.copy.spectate.stageHint}
          speed={app.speed}
          left={app.spectate.left}
          right={app.spectate.right}
          logs={app.spectate.logs}
          recentResults={app.spectate.recentResults}
          library={app.spectate.library}
          pauseLabel={app.copy.spectate.pause}
          resumeLabel={app.copy.spectate.resume}
          backHomeLabel={app.copy.spectate.backHome}
          speedLabel={app.copy.spectate.speed}
          speedOptions={app.copy.spectate.speedOptions}
          currentBattleLabel={app.copy.spectate.currentBattle}
          recentResultsLabel={app.copy.spectate.recentResults}
          libraryLabel={app.copy.spectate.library}
          onTogglePause={app.togglePause}
          onBackHome={app.goHome}
          onSetSpeed={app.setSpeed}
        />
      ) : null}

      {app.screen === "summary" && app.summary !== null ? (
        <SummaryScreen
          eyebrow={app.copy.summary.eyebrow}
          title={app.copy.summary.title}
          subtitle={app.copy.summary.subtitle}
          completedBattles={app.summary.completedBattles}
          ties={app.summary.ties}
          longestStreak={app.summary.longestStreak}
          leaderboardLabel={app.copy.summary.leaderboard}
          recentResultsLabel={app.copy.summary.recentResults}
          libraryLabel={app.copy.summary.library}
          leaderboard={app.summary.leaderboard}
          recentResults={app.summary.recentResults}
          library={app.summary.library}
          restartLabel={app.copy.summary.restart}
          homeLabel={app.copy.summary.home}
          onRestart={app.restartStage}
          onHome={app.goHome}
        />
      ) : null}

      {app.toast !== null ? (
        <div className="toast" role="status">
          {app.toast}
        </div>
      ) : null}
    </div>
  );
}
