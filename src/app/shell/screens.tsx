import type { BattleLogEntry, BattleRecord } from "@/domain/types";

import type { SpectateSpeed } from "@/app/state/types";

interface ActionButtonProps {
  readonly label: string;
  readonly tone?: "primary" | "secondary" | "ghost";
  readonly onClick: () => void;
  readonly disabled?: boolean;
}

function ActionButton(props: ActionButtonProps) {
  return (
    <button
      className={`action-button action-button--${props.tone ?? "secondary"}`}
      onClick={props.onClick}
      disabled={props.disabled}
      type="button"
    >
      {props.label}
    </button>
  );
}

function Eyebrow(props: { readonly children: string }) {
  return <span className="screen-eyebrow">{props.children}</span>;
}

function StatPill(props: { readonly label: string; readonly value: string }) {
  return (
    <div className="stat-pill">
      <span className="stat-pill__label">{props.label}</span>
      <strong className="stat-pill__value">{props.value}</strong>
    </div>
  );
}

function TechniqueCard(props: {
  readonly title: string;
  readonly subtitle: string;
  readonly description: string;
}) {
  return (
    <article className="technique-card">
      <header className="technique-card__header">
        <strong>{props.title}</strong>
        <span>{props.subtitle}</span>
      </header>
      <p>{props.description}</p>
    </article>
  );
}

function ResultBadge(props: { readonly record: BattleRecord }) {
  return (
    <article className="result-badge">
      <strong className="result-badge__winner">{props.record.winnerName}</strong>
      <span className="result-badge__loser">
        {props.record.outcome === "tie"
          ? "与对手同归于尽"
          : `击败 ${props.record.loserName}`}
      </span>
      <span className="result-badge__exp">
        经验 {props.record.totalExperience}
      </span>
    </article>
  );
}

function ParticipantPanel(props: {
  readonly card: {
    readonly name: string;
    readonly title: string;
    readonly hpLabel: string;
    readonly hpPercent: number;
    readonly actionPercent: number;
    readonly meta: readonly { readonly label: string; readonly value: string }[];
    readonly stats: readonly { readonly label: string; readonly value: string }[];
    readonly techniques: readonly {
      readonly id: string;
      readonly title: string;
      readonly subtitle: string;
      readonly description: string;
    }[];
  };
}) {
  return (
    <section className="participant-panel">
      <header className="participant-panel__header">
        <div>
          <h3>{props.card.name}</h3>
          <p>{props.card.title}</p>
        </div>
        <div className="participant-panel__bars">
          <div className="bar">
            <div className="bar__label-row">
              <span>生命</span>
              <strong>{props.card.hpLabel}</strong>
            </div>
            <div className="bar__track">
              <div
                className="bar__fill bar__fill--hp"
                style={{ width: `${props.card.hpPercent * 100}%` }}
              />
            </div>
          </div>
          <div className="bar">
            <div className="bar__label-row">
              <span>行动条</span>
              <strong>{Math.round(props.card.actionPercent * 100)}%</strong>
            </div>
            <div className="bar__track">
              <div
                className="bar__fill bar__fill--action"
                style={{ width: `${props.card.actionPercent * 100}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <div className="participant-panel__meta">
        {props.card.meta.map((item) => (
          <StatPill key={item.label} label={item.label} value={item.value} />
        ))}
      </div>

      <div className="participant-panel__stats">
        {props.card.stats.map((item) => (
          <StatPill key={item.label} label={item.label} value={item.value} />
        ))}
      </div>

      <div className="technique-grid">
        {props.card.techniques.map((technique) => (
          <TechniqueCard key={technique.id} {...technique} />
        ))}
      </div>
    </section>
  );
}

export function HomeScreen(props: {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly bullets: readonly string[];
  readonly primary: string;
  readonly secondary: string;
  readonly player: string;
  readonly playerHint: string;
  readonly onStart: () => void;
  readonly onHelp: () => void;
  readonly onPlayerMode: () => void;
}) {
  return (
    <section className="screen screen--home" data-testid="home-screen">
      <div className="hero-card">
        <Eyebrow>{props.eyebrow}</Eyebrow>
        <h1>{props.title}</h1>
        <p className="hero-card__subtitle">{props.subtitle}</p>
        <ul className="hero-card__list">
          {props.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      </div>

      <div className="hero-card hero-card--muted">
        <strong>{props.player}</strong>
        <p>{props.playerHint}</p>
        <div className="actions">
          <ActionButton label={props.primary} tone="primary" onClick={props.onStart} />
          <ActionButton
            label={props.player}
            tone="secondary"
            onClick={props.onPlayerMode}
          />
          <ActionButton label={props.secondary} tone="ghost" onClick={props.onHelp} />
        </div>
      </div>
    </section>
  );
}

export function HelpScreen(props: {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly sections: readonly { readonly title: string; readonly body: string }[];
  readonly pageLabel: string;
  readonly previous: string;
  readonly next: string;
  readonly start: string;
  readonly home: string;
  readonly onPrevious: () => void;
  readonly onNext: () => void;
  readonly onStart: () => void;
  readonly onHome: () => void;
}) {
  return (
    <section className="screen screen--help" data-testid="help-screen">
      <div className="panel-card">
        <Eyebrow>{props.eyebrow}</Eyebrow>
        <h2>{props.title}</h2>
        <p className="panel-card__subtitle">{props.subtitle}</p>
        <div className="help-grid">
          {props.sections.map((section) => (
            <article className="help-item" key={section.title}>
              <h3>{section.title}</h3>
              <p>{section.body}</p>
            </article>
          ))}
        </div>
        <div className="help-footer">
          <span className="page-chip">{props.pageLabel}</span>
          <div className="actions actions--compact">
            <ActionButton label={props.previous} onClick={props.onPrevious} />
            <ActionButton label={props.next} onClick={props.onNext} />
          </div>
        </div>
      </div>

      <div className="actions">
        <ActionButton label={props.start} tone="primary" onClick={props.onStart} />
        <ActionButton label={props.home} tone="ghost" onClick={props.onHome} />
      </div>
    </section>
  );
}

export function SpectateScreen(props: {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly battleStatus: string;
  readonly paused: boolean;
  readonly stageLabel: string;
  readonly stageHint: string;
  readonly speed: SpectateSpeed;
  readonly left: Parameters<typeof ParticipantPanel>[0]["card"];
  readonly right: Parameters<typeof ParticipantPanel>[0]["card"];
  readonly logs: readonly BattleLogEntry[];
  readonly recentResults: readonly BattleRecord[];
  readonly library: readonly { readonly grade: string; readonly label: string; readonly count: number }[];
  readonly pauseLabel: string;
  readonly resumeLabel: string;
  readonly backHomeLabel: string;
  readonly speedLabel: string;
  readonly speedOptions: Record<SpectateSpeed, string>;
  readonly currentBattleLabel: string;
  readonly recentResultsLabel: string;
  readonly libraryLabel: string;
  readonly onTogglePause: () => void;
  readonly onBackHome: () => void;
  readonly onSetSpeed: (speed: SpectateSpeed) => void;
}) {
  return (
    <section className="screen screen--spectate" data-testid="spectate-screen">
      <header className="battle-hero">
        <div>
          <Eyebrow>{props.eyebrow}</Eyebrow>
          <h2>{props.title}</h2>
          <p>{props.subtitle}</p>
        </div>
        <div className="battle-hero__meta">
          <span className="page-chip">{props.battleStatus}</span>
          <span className="page-chip">{props.stageLabel}</span>
        </div>
      </header>

      <div className="control-bar">
        <div>
          <strong>{props.stageLabel}</strong>
          <p>{props.stageHint}</p>
        </div>
        <div className="speed-group" aria-label={props.speedLabel}>
          {([1, 2, 4] as const).map((speed) => (
            <button
              key={speed}
              className={`speed-chip${props.speed === speed ? " speed-chip--active" : ""}`}
              onClick={() => props.onSetSpeed(speed)}
              type="button"
            >
              {props.speedOptions[speed]}
            </button>
          ))}
        </div>
        <div className="actions actions--compact">
          <ActionButton
            label={props.paused ? props.resumeLabel : props.pauseLabel}
            onClick={props.onTogglePause}
          />
          <ActionButton
            label={props.backHomeLabel}
            tone="ghost"
            onClick={props.onBackHome}
          />
        </div>
      </div>

      <div className="battle-stage">
        <ParticipantPanel card={props.left} />
        <ParticipantPanel card={props.right} />
      </div>

      <div className="spectate-grid">
        <section className="panel-card">
          <div className="panel-card__header">
            <h3>{props.currentBattleLabel}</h3>
          </div>
          <div className="log-list">
            {props.logs.slice(-18).map((log) => (
              <div className={`log-item log-item--${log.tone}`} key={log.id}>
                {log.message}
              </div>
            ))}
          </div>
        </section>

        <section className="panel-card">
          <div className="panel-card__header">
            <h3>{props.recentResultsLabel}</h3>
          </div>
          <div className="result-list">
            {props.recentResults.length === 0 ? (
              <p className="empty-copy">本轮还没有结算结果。</p>
            ) : (
              props.recentResults
                .slice()
                .reverse()
                .map((record) => <ResultBadge key={record.id} record={record} />)
            )}
          </div>
        </section>

        <section className="panel-card">
          <div className="panel-card__header">
            <h3>{props.libraryLabel}</h3>
          </div>
          <div className="library-grid">
            {props.library.map((item) => (
              <StatPill key={item.grade} label={item.label} value={`${item.count}`} />
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}

export function SummaryScreen(props: {
  readonly eyebrow: string;
  readonly title: string;
  readonly subtitle: string;
  readonly completedBattles: number;
  readonly ties: number;
  readonly longestStreak: string;
  readonly leaderboardLabel: string;
  readonly recentResultsLabel: string;
  readonly libraryLabel: string;
  readonly leaderboard: readonly {
    readonly id: string;
    readonly name: string;
    readonly title: string;
    readonly wins: number;
    readonly level: number;
    readonly strategy: string;
  }[];
  readonly recentResults: readonly BattleRecord[];
  readonly library: readonly { readonly grade: string; readonly label: string; readonly count: number }[];
  readonly restartLabel: string;
  readonly homeLabel: string;
  readonly onRestart: () => void;
  readonly onHome: () => void;
}) {
  return (
    <section className="screen screen--summary" data-testid="summary-screen">
      <div className="panel-card">
        <Eyebrow>{props.eyebrow}</Eyebrow>
        <h2>{props.title}</h2>
        <p className="panel-card__subtitle">{props.subtitle}</p>
        <div className="summary-meta">
          <StatPill label="完成场次" value={`${props.completedBattles}`} />
          <StatPill label="平局" value={`${props.ties}`} />
          <StatPill label="最长连胜" value={props.longestStreak} />
        </div>
      </div>

      <div className="spectate-grid">
        <section className="panel-card">
          <div className="panel-card__header">
            <h3>{props.leaderboardLabel}</h3>
          </div>
          <div className="leaderboard">
            {props.leaderboard.map((entry) => (
              <article className="leaderboard-row" key={entry.id}>
                <div>
                  <strong>{entry.name}</strong>
                  <p>
                    {entry.title} · {entry.strategy}
                  </p>
                </div>
                <div className="leaderboard-row__meta">
                  <span>{entry.wins} 胜</span>
                  <span>Lv.{entry.level}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="panel-card">
          <div className="panel-card__header">
            <h3>{props.recentResultsLabel}</h3>
          </div>
          <div className="result-list">
            {props.recentResults
              .slice()
              .reverse()
              .map((record) => <ResultBadge key={record.id} record={record} />)}
          </div>
        </section>

        <section className="panel-card">
          <div className="panel-card__header">
            <h3>{props.libraryLabel}</h3>
          </div>
          <div className="library-grid">
            {props.library.map((item) => (
              <StatPill key={item.grade} label={item.label} value={`${item.count}`} />
            ))}
          </div>
        </section>
      </div>

      <div className="actions">
        <ActionButton label={props.restartLabel} tone="primary" onClick={props.onRestart} />
        <ActionButton label={props.homeLabel} tone="ghost" onClick={props.onHome} />
      </div>
    </section>
  );
}
