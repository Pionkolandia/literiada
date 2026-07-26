"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Audience,
  Category,
  CATEGORIES,
  createRound,
  Level,
  LEVELS,
} from "./game-data";

type Screen = "home" | "setup" | "round" | "summary" | "sheet" | "bank";
type ScoreMode = "classic" | "simple";
type RoundRecord = { round: number; letter: string; categories: string[] };
type OwnCategory = { id: string; name: string; pack: string };

type Settings = {
  audience: Audience;
  level: Level;
  rounds: number;
  seconds: number;
  adultSeconds: number;
  childSeconds: number;
  forbiddenCount: number;
  scoreMode: ScoreMode;
  sound: boolean;
};

const defaults: Settings = {
  audience: "children",
  level: "poszukiwacze",
  rounds: 5,
  seconds: 90,
  adultSeconds: 60,
  childSeconds: 90,
  forbiddenCount: 1,
  scoreMode: "simple",
  sound: true,
};

const AUDIENCES: { id: Audience; icon: string; label: string; hint: string }[] = [
  { id: "children", icon: "✦", label: "Dzieci", hint: "Kategorie bliskie codzienności" },
  { id: "adults", icon: "◆", label: "Dorośli", hint: "Więcej wiedzy i wyzwań" },
  { id: "family", icon: "♥", label: "Dzieci i dorośli", hint: "Wspólne kategorie, dwa czasy" },
];

function formatTime(total: number) {
  const safe = Math.max(0, total);
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}

function playBell() {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = 660;
    gain.gain.setValueAtTime(0.15, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.55);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.55);
  } catch {
    // Sound is an enhancement; the visual timer remains fully usable.
  }
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("home");
  const [settings, setSettings] = useState<Settings>(defaults);
  const [hydrated, setHydrated] = useState(false);
  const [roundNumber, setRoundNumber] = useState(1);
  const [roundData, setRoundData] = useState<{
    letter: string;
    categories: Category[];
  }>(() => createRound("children", "poszukiwacze", 1, [], []));
  const [remaining, setRemaining] = useState(defaults.seconds);
  const [childRemaining, setChildRemaining] = useState(defaults.childSeconds);
  const [running, setRunning] = useState(false);
  const [history, setHistory] = useState<RoundRecord[]>([]);
  const [notice, setNotice] = useState("");
  const [ownCategories, setOwnCategories] = useState<OwnCategory[]>([]);
  const [ownName, setOwnName] = useState("");
  const [bankQuery, setBankQuery] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("literiada-settings");
      const savedOwn = localStorage.getItem("literiada-own-categories");
      if (saved) setSettings({ ...defaults, ...JSON.parse(saved) });
      if (savedOwn) setOwnCategories(JSON.parse(savedOwn));
    } catch {
      // Invalid local data should never block starting a game.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("literiada-settings", JSON.stringify(settings));
  }, [settings, hydrated]);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setRemaining((current) => Math.max(0, current - 1));
      if (settings.audience === "family") {
        setChildRemaining((current) => Math.max(0, current - 1));
      }
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running, settings.audience]);

  useEffect(() => {
    if (!running) return;
    if (settings.audience === "family" && remaining === 0 && childRemaining > 0) {
      setNotice("Czas dorosłych minął — odłóżcie długopisy");
    }
    const isFinished =
      settings.audience === "family"
        ? childRemaining === 0
        : remaining === 0;
    if (isFinished) {
      setRunning(false);
      setNotice("Koniec czasu!");
      if (settings.sound) playBell();
    }
  }, [
    remaining,
    childRemaining,
    running,
    settings.audience,
    settings.sound,
  ]);

  const makeRound = useCallback(
    (nextRound = roundNumber) => {
      const usedLetters = history.map((item) => item.letter);
      const usedCategoryIds = history.flatMap((item) => item.categories);
      const next = createRound(
        settings.audience,
        settings.level,
        settings.forbiddenCount,
        usedLetters,
        usedCategoryIds,
      );
      setRoundNumber(nextRound);
      setRoundData(next);
      setRemaining(
        settings.audience === "family"
          ? settings.adultSeconds
          : settings.seconds,
      );
      setChildRemaining(settings.childSeconds);
      setRunning(false);
      setNotice("");
    },
    [history, roundNumber, settings],
  );

  const startGame = () => {
    setHistory([]);
    setRoundNumber(1);
    const next = createRound(
      settings.audience,
      settings.level,
      settings.forbiddenCount,
      [],
      [],
    );
    setRoundData(next);
    setRemaining(
      settings.audience === "family"
        ? settings.adultSeconds
        : settings.seconds,
    );
    setChildRemaining(settings.childSeconds);
    setRunning(false);
    setNotice("");
    setScreen("round");
  };

  const finishRound = () => {
    const record: RoundRecord = {
      round: roundNumber,
      letter: roundData.letter,
      categories: roundData.categories.map((category) => category.id),
    };
    const nextHistory = [...history, record];
    setHistory(nextHistory);
    setRunning(false);
    if (roundNumber >= settings.rounds) {
      setScreen("summary");
      return;
    }
    const next = createRound(
      settings.audience,
      settings.level,
      settings.forbiddenCount,
      nextHistory.map((item) => item.letter),
      nextHistory.flatMap((item) => item.categories),
    );
    setRoundData(next);
    setRoundNumber(roundNumber + 1);
    setRemaining(
      settings.audience === "family"
        ? settings.adultSeconds
        : settings.seconds,
    );
    setChildRemaining(settings.childSeconds);
    setNotice("");
  };

  const toggleTimer = useCallback(() => {
    const finished =
      settings.audience === "family"
        ? childRemaining === 0
        : remaining === 0;
    if (!finished) setRunning((value) => !value);
  }, [childRemaining, remaining, settings.audience]);

  useEffect(() => {
    if (screen !== "round") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;
      if (event.code === "Space") {
        event.preventDefault();
        toggleTimer();
      }
      if (event.key.toLowerCase() === "r") makeRound();
      if (event.key.toLowerCase() === "f") {
        void document.documentElement.requestFullscreen?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [makeRound, screen, toggleTimer]);

  const updateAudience = (audience: Audience) => {
    const next: Partial<Settings> = { audience };
    if (audience === "children") {
      next.level = "poszukiwacze";
      next.seconds = 90;
      next.forbiddenCount = 1;
      next.scoreMode = "simple";
    } else if (audience === "adults") {
      next.level = "eksperci";
      next.seconds = 60;
      next.forbiddenCount = 2;
      next.scoreMode = "classic";
    } else {
      next.level = "poszukiwacze";
      next.forbiddenCount = 1;
      next.scoreMode = "simple";
    }
    setSettings((current) => ({ ...current, ...next }));
  };

  const setLevel = (level: Level) => {
    const preset = LEVELS[level];
    setSettings((current) => ({
      ...current,
      level,
      seconds: preset.time,
      scoreMode: level === "odkrywcy" ? "simple" : current.scoreMode,
    }));
  };

  const addOwnCategory = (event: React.FormEvent) => {
    event.preventDefault();
    const name = ownName.trim();
    if (!name) return;
    const next = [
      ...ownCategories,
      { id: `${Date.now()}`, name, pack: "Własne nauczyciela" },
    ];
    setOwnCategories(next);
    localStorage.setItem("literiada-own-categories", JSON.stringify(next));
    setOwnName("");
  };

  const filteredBank = useMemo(() => {
    const query = bankQuery.trim().toLocaleLowerCase("pl");
    return CATEGORIES.filter(
      (category) =>
        !query ||
        category.name.toLocaleLowerCase("pl").includes(query) ||
        category.pack.toLocaleLowerCase("pl").includes(query),
    );
  }, [bankQuery]);

  if (!hydrated) {
    return (
      <main className="loading-screen" aria-live="polite">
        <span className="brand-mark">L</span>
        <p>Układamy pierwszą rundę…</p>
      </main>
    );
  }

  return (
    <main className={`app-shell screen-${screen}`}>
      <header className="topbar no-print">
        <button className="brand" onClick={() => setScreen("home")}>
          <span className="brand-mark">L</span>
          <span>Literiada</span>
        </button>
        <nav aria-label="Główne menu">
          <button onClick={() => setScreen("bank")}>Bank kategorii</button>
          <button onClick={() => setScreen("sheet")}>Arkusze</button>
          <button
            className="icon-button"
            aria-label={settings.sound ? "Wycisz dźwięk" : "Włącz dźwięk"}
            onClick={() =>
              setSettings((current) => ({ ...current, sound: !current.sound }))
            }
          >
            {settings.sound ? "♫" : "♪̸"}
          </button>
        </nav>
      </header>

      {screen === "home" && (
        <section className="home-view">
          <div className="hero">
            <div className="hero-copy">
              <span className="eyebrow">Gra słowna dla każdej grupy</span>
              <h1>
                Jedna litera.<br />
                Pięć kategorii.<br />
                <em>Czas start!</em>
              </h1>
              <p>
                Uruchom angażującą rundę w mniej niż minutę. Literiada dobierze
                poziom, bezpieczną literę i zawsze dorzuci kreatywną kategorię.
              </p>
              <div className="hero-actions">
                <button className="primary large" onClick={() => setScreen("setup")}>
                  <span className="action-label">Nowa gra</span>
                  <span className="action-arrow" aria-hidden="true">→</span>
                </button>
                <button className="secondary large" onClick={startGame}>
                  <span className="action-icon" aria-hidden="true">▶</span>
                  <span className="action-label">Szybka runda</span>
                </button>
              </div>
              <div className="trust-row">
                <span>✓ Bez logowania</span>
                <span>✓ Na tablicę i telefon</span>
                <span>✓ Gotowe do druku</span>
              </div>
            </div>
            <div className="hero-board" aria-label="Przykładowa runda">
              <div className="floating-letter letter-a">A</div>
              <div className="floating-letter letter-k">K</div>
              <div className="round-demo">
                <div className="demo-top">
                  <span>RUNDA 2 / 5</span>
                  <strong>01:24</strong>
                </div>
                <div className="demo-letter">M</div>
                {[
                  ["🐾", "Zwierzę"],
                  ["🍎", "Jedzenie"],
                  ["🎒", "Rzecz w plecaku"],
                  ["🏃", "Czynność na dworze"],
                  ["☺", "Coś pod łóżkiem"],
                ].map(([icon, label], index) => (
                  <div className={`demo-card c${index + 1}`} key={label}>
                    <span>{icon}</span>
                    {label}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="feature-strip">
            <article>
              <span>01</span>
              <div><strong>Dopasowana do wieku</strong><p>Od Odkrywców po Ekspertów</p></div>
            </article>
            <article>
              <span>02</span>
              <div><strong>Mądre losowanie</strong><p>Każda kategoria ma dobre odpowiedzi</p></div>
            </article>
            <article>
              <span>03</span>
              <div><strong>Równe szanse</strong><p>Dwa czasy w trybie rodzinnym</p></div>
            </article>
          </div>
        </section>
      )}

      {screen === "setup" && (
        <section className="setup-view">
          <div className="section-heading">
            <button className="back-link" onClick={() => setScreen("home")}>← Strona główna</button>
            <span className="step-label">KROK 1 Z 2</span>
            <h1>Ustawmy dobrą rundę</h1>
            <p>Wybierz grupę. Pozostałe ustawienia dopasujemy automatycznie — każde możesz zmienić.</p>
          </div>

          <div className="setup-grid">
            <section className="config-card">
              <h2>Dla kogo gramy?</h2>
              <div className="audience-grid">
                {AUDIENCES.map((audience) => (
                  <button
                    key={audience.id}
                    className={settings.audience === audience.id ? "selected" : ""}
                    onClick={() => updateAudience(audience.id)}
                    aria-pressed={settings.audience === audience.id}
                  >
                    <span className="audience-icon">{audience.icon}</span>
                    <strong>{audience.label}</strong>
                    <small>{audience.hint}</small>
                    <i aria-hidden="true">✓</i>
                  </button>
                ))}
              </div>
            </section>

            <section className="config-card">
              <h2>Poziom graczy</h2>
              <div className="level-list">
                {(Object.keys(LEVELS) as Level[]).map((level) => (
                  <button
                    key={level}
                    className={settings.level === level ? "selected" : ""}
                    onClick={() => setLevel(level)}
                    aria-pressed={settings.level === level}
                  >
                    <span className={`level-dot ${level}`}>{LEVELS[level].name.slice(0, 1)}</span>
                    <span><strong>{LEVELS[level].name}</strong><small>{LEVELS[level].age} · {LEVELS[level].description}</small></span>
                    <i>{settings.level === level ? "✓" : "→"}</i>
                  </button>
                ))}
              </div>
            </section>

            <section className="config-card compact-card">
              <h2>Szczegóły gry</h2>
              <div className="field-grid">
                <label>
                  Liczba rund
                  <select
                    value={settings.rounds}
                    onChange={(event) => setSettings((current) => ({ ...current, rounds: Number(event.target.value) }))}
                  >
                    {[3, 4, 5, 6, 7, 8, 10].map((value) => <option key={value} value={value}>{value}</option>)}
                  </select>
                </label>
                {settings.audience !== "family" && (
                  <label>
                    Czas rundy
                    <select
                      value={settings.seconds}
                      onChange={(event) => setSettings((current) => ({ ...current, seconds: Number(event.target.value) }))}
                    >
                      {[45, 60, 75, 90, 120].map((value) => <option key={value} value={value}>{value} sekund</option>)}
                    </select>
                  </label>
                )}
                {settings.audience === "family" && (
                  <>
                    <label>
                      Dorośli
                      <select
                        value={settings.adultSeconds}
                        onChange={(event) => setSettings((current) => ({ ...current, adultSeconds: Number(event.target.value) }))}
                      >
                        {[45, 60, 75, 90].map((value) => <option key={value} value={value}>{value} sekund</option>)}
                      </select>
                    </label>
                    <label>
                      Dzieci
                      <select
                        value={settings.childSeconds}
                        onChange={(event) => setSettings((current) => ({ ...current, childSeconds: Number(event.target.value) }))}
                      >
                        {[60, 75, 90, 120].map((value) => <option key={value} value={value}>{value} sekund</option>)}
                      </select>
                    </label>
                  </>
                )}
                <label>
                  Wyrazy zabronione
                  <select
                    value={settings.forbiddenCount}
                    onChange={(event) => setSettings((current) => ({ ...current, forbiddenCount: Number(event.target.value) }))}
                  >
                    <option value={0}>Wyłączone</option>
                    <option value={1}>1 wyraz</option>
                    <option value={2}>2 wyrazy</option>
                    <option value={3}>3 wyrazy</option>
                  </select>
                </label>
                <label>
                  Punktacja
                  <select
                    value={settings.scoreMode}
                    onChange={(event) => setSettings((current) => ({ ...current, scoreMode: event.target.value as ScoreMode }))}
                  >
                    <option value="simple">Prosta dla młodszych</option>
                    <option value="classic">Klasyczna 3–2–1</option>
                  </select>
                </label>
              </div>
            </section>
          </div>

          <aside className="setup-summary">
            <div>
              <span>GOTOWY ZESTAW</span>
              <strong>{LEVELS[settings.level].name} · {settings.rounds} rund · 5 kategorii</strong>
              <small>
                {settings.audience === "family"
                  ? `${settings.adultSeconds}s dorośli / ${settings.childSeconds}s dzieci`
                  : `${settings.seconds} sekund na rundę`}
              </small>
            </div>
            <button className="primary large" onClick={startGame}>Losuj pierwszą rundę →</button>
          </aside>
        </section>
      )}

      {screen === "round" && (
        <section className={`round-view ${childRemaining <= 10 || (settings.audience !== "family" && remaining <= 10) ? "ending" : ""}`}>
          <div className="round-header no-print">
            <div>
              <span>RUNDA {roundNumber} Z {settings.rounds}</span>
              <div className="progress-dots" aria-label={`Runda ${roundNumber} z ${settings.rounds}`}>
                {Array.from({ length: settings.rounds }).map((_, index) => (
                  <i key={index} className={index < roundNumber ? "active" : ""} />
                ))}
              </div>
            </div>
            <div className="round-tools">
              <button onClick={() => void document.documentElement.requestFullscreen?.()}>⛶ Pełny ekran</button>
              <button onClick={() => setScreen("setup")}>⚙ Ustawienia</button>
            </div>
          </div>

          <div className="round-stage">
            <section className="letter-panel">
              <span>WASZA LITERA</span>
              <strong>{roundData.letter}</strong>
              <small>Każda kategoria ma kilka dobrych odpowiedzi</small>
            </section>

            <section className="category-panel">
              <div className="category-heading">
                <div><span>PIĘĆ KATEGORII</span><h1>Znajdź słowo na literę {roundData.letter}</h1></div>
                <button onClick={() => makeRound()} disabled={running}>↻ Wylosuj ponownie</button>
              </div>
              <div className="category-list">
                {roundData.categories.map((category, index) => (
                  <article key={category.id} className={category.fun ? "fun-card" : ""}>
                    <span className="category-number">{index + 1}</span>
                    <span className="category-icon">{category.icon}</span>
                    <div className="category-name">
                      <h2>{category.name}</h2>
                      {category.fun && <span className="creative-label">KREATYWNA</span>}
                    </div>
                    {settings.forbiddenCount > 0 && (
                      <div
                        className="forbidden-zone"
                        aria-label={`Nie wpisuj: ${category.answers[roundData.letter]
                          ?.slice(0, settings.forbiddenCount)
                          .join(", ")}`}
                      >
                        <span className="forbidden-label">⊘ NIE WPISUJ</span>
                        <div className="forbidden-pills">
                          {category.answers[roundData.letter]
                            ?.slice(0, settings.forbiddenCount)
                            .map((answer) => (
                              <span className="forbidden-pill" key={answer}>
                                {answer}
                              </span>
                            ))}
                        </div>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>

            <aside className="timer-panel">
              {settings.audience === "family" ? (
                <div className="dual-timers">
                  <div className={remaining === 0 ? "stopped" : ""}>
                    <span>DOROŚLI</span>
                    <strong>{remaining === 0 ? "STOP" : formatTime(remaining)}</strong>
                    <small>Czas podstawowy</small>
                  </div>
                  <div className={childRemaining <= 10 ? "warning" : ""}>
                    <span>DZIECI</span>
                    <strong>{formatTime(childRemaining)}</strong>
                    <small>Pełny czas</small>
                  </div>
                </div>
              ) : (
                <div className="single-timer">
                  <span>POZOSTAŁO</span>
                  <strong>{formatTime(remaining)}</strong>
                </div>
              )}
              <div
                className="timer-progress"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={settings.audience === "family" ? settings.childSeconds : settings.seconds}
                aria-valuenow={settings.audience === "family" ? childRemaining : remaining}
              >
                <i
                  style={{
                    width: `${Math.max(
                      0,
                      ((settings.audience === "family" ? childRemaining : remaining) /
                        (settings.audience === "family" ? settings.childSeconds : settings.seconds)) *
                        100,
                    )}%`,
                  }}
                />
              </div>
              {notice && <div className="timer-notice" role="status">{notice}</div>}
              <div className="timer-actions no-print">
                <button className="primary timer-start" onClick={toggleTimer}>
                  {running ? "Ⅱ Pauza" : remaining === 0 && childRemaining === 0 ? "Koniec" : "▶ Start"}
                </button>
                <button
                  className="secondary"
                  onClick={() => {
                    setRemaining(settings.audience === "family" ? settings.adultSeconds : settings.seconds);
                    setChildRemaining(settings.childSeconds);
                    setRunning(false);
                    setNotice("");
                  }}
                >
                  ↺ Reset
                </button>
              </div>
              <button className="finish-link no-print" onClick={finishRound}>Zakończ rundę →</button>
              <small className="keyboard-tip no-print">Spacja: start/pauza · R: losuj · F: pełny ekran</small>
            </aside>
          </div>
        </section>
      )}

      {screen === "summary" && (
        <section className="summary-view">
          <div className="summary-badge">✓</div>
          <span className="eyebrow">GRA ZAKOŃCZONA</span>
          <h1>Świetna robota!</h1>
          <p>Za Wami {history.length} rund i {history.length * 5} słownych wyzwań.</p>
          <div className="history-card">
            <h2>Historia gry</h2>
            {history.map((item) => (
              <div key={item.round}>
                <span>Runda {item.round}</span>
                <strong>{item.letter}</strong>
                <p>{item.categories.map((id) => CATEGORIES.find((category) => category.id === id)?.name).join(" · ")}</p>
              </div>
            ))}
          </div>
          <div className="score-rules">
            <strong>{settings.scoreMode === "classic" ? "Punktacja 3–2–1" : "Punktacja prosta"}</strong>
            <p>
              {settings.scoreMode === "classic"
                ? "3 pkt — odpowiedź unikalna · 2 pkt — ta sama u dwóch osób · 1 pkt — ta sama u co najmniej trzech osób · 0 pkt — błąd lub wyraz zabroniony."
                : "1 pkt za każdą poprawną odpowiedź i dodatkowy 1 pkt za odpowiedź unikalną. Wyraz zabroniony zawsze daje 0 punktów."}
            </p>
          </div>
          <div className="summary-actions">
            <button className="primary large" onClick={startGame}>Zagraj ponownie</button>
            <button className="secondary large" onClick={() => setScreen("sheet")}>Przygotuj arkusz</button>
            <button className="text-button" onClick={() => setScreen("home")}>Wróć na stronę główną</button>
          </div>
        </section>
      )}

      {screen === "sheet" && (
        <section className="sheet-view">
          <div className="section-heading no-print">
            <button className="back-link" onClick={() => setScreen("home")}>← Strona główna</button>
            <span className="step-label">GENERATOR A4</span>
            <h1>Arkusz gotowy do gry</h1>
            <p>Wydrukuj pusty arkusz w układzie poziomym albo zapisz go jako PDF.</p>
            <div className="sheet-actions">
              <button className="primary" onClick={() => window.print()}>⎙ Drukuj / zapisz PDF</button>
              <button className="secondary" onClick={() => makeRound()}>↻ Zmień zestaw</button>
            </div>
          </div>
          <div className="print-sheet">
            <header>
              <div><span className="brand-mark">L</span><strong>Literiada</strong></div>
              <p>Jedna litera. Pięć kategorii. Czas start!</p>
              <b>KOD: LIT-{roundData.letter}{settings.rounds}</b>
            </header>
            <div className="student-fields">
              <span>Gracz / drużyna: __________________________</span>
              <span>Klasa: __________</span>
              <span>Data: __________</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Runda</th>
                  <th>Litera</th>
                  {roundData.categories.map((category) => (
                    <th key={category.id}>
                      {category.name}
                      {settings.forbiddenCount > 0 && (
                        <small>Nie wpisuj: {category.answers[roundData.letter]?.slice(0, settings.forbiddenCount).join(", ")}</small>
                      )}
                    </th>
                  ))}
                  <th>Punkty</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: settings.rounds }).map((_, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>{index === 0 ? roundData.letter : ""}</td>
                    {roundData.categories.map((category) => <td key={category.id} />)}
                    <td />
                  </tr>
                ))}
              </tbody>
            </table>
            <footer>
              <p><strong>Punktacja 3–2–1:</strong> 3 pkt za odpowiedź unikalną · 2 pkt, gdy odpowiedź powtórzyły 2 osoby · 1 pkt, gdy powtórzyły ją min. 3 osoby.</p>
              <p><strong>Ważne:</strong> brak, błąd, zła litera lub wyraz zabroniony = 0 punktów.</p>
              <strong>Suma punktów: __________</strong>
            </footer>
          </div>
        </section>
      )}

      {screen === "bank" && (
        <section className="bank-view">
          <div className="section-heading">
            <button className="back-link" onClick={() => setScreen("home")}>← Strona główna</button>
            <span className="step-label">BANK KATEGORII</span>
            <h1>Słowa dopasowane do graczy</h1>
            <p>Każda kategoria ma sprawdzone litery i odpowiedzi. Własne pomysły zapisują się na tym urządzeniu.</p>
          </div>
          <div className="bank-toolbar">
            <label>
              <span>⌕</span>
              <input
                value={bankQuery}
                onChange={(event) => setBankQuery(event.target.value)}
                placeholder="Szukaj kategorii lub pakietu"
              />
            </label>
            <span>{filteredBank.length + ownCategories.length} kategorii</span>
          </div>
          <div className="bank-layout">
            <div className="bank-list">
              {filteredBank.map((category) => (
                <article key={category.id}>
                  <span>{category.icon}</span>
                  <div><strong>{category.name}</strong><small>{category.pack}</small></div>
                  <div className="tag-row">
                    {category.fun && <i>Kreatywna</i>}
                    <i>{Object.keys(category.answers).join(" · ")}</i>
                  </div>
                </article>
              ))}
              {ownCategories.map((category) => (
                <article key={category.id} className="own-category">
                  <span>✎</span>
                  <div><strong>{category.name}</strong><small>{category.pack}</small></div>
                  <button
                    aria-label={`Usuń kategorię ${category.name}`}
                    onClick={() => {
                      const next = ownCategories.filter((item) => item.id !== category.id);
                      setOwnCategories(next);
                      localStorage.setItem("literiada-own-categories", JSON.stringify(next));
                    }}
                  >
                    Usuń
                  </button>
                </article>
              ))}
            </div>
            <aside className="own-form">
              <span className="own-icon">✎</span>
              <h2>Moja kategoria</h2>
              <p>Dodaj pomysł, który chcesz wykorzystać na kolejnych zajęciach.</p>
              <form onSubmit={addOwnCategory}>
                <label>
                  Nazwa kategorii
                  <input
                    value={ownName}
                    onChange={(event) => setOwnName(event.target.value)}
                    placeholder="np. Coś z naszej lektury"
                  />
                </label>
                <button className="primary" type="submit">+ Dodaj kategorię</button>
              </form>
              <small>Zapisywane lokalnie — bez konta i logowania.</small>
            </aside>
          </div>
        </section>
      )}
    </main>
  );
}
