import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  BookOpen,
  ScrollText,
  Volume2,
  VolumeX,
  RotateCcw,
  ChevronRight,
  Hourglass,
  Sparkles,
  Shield,
  FlaskConical,
  Swords,
  CalendarDays,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Quest Log // Life RPG — Ficha de PEDRO" },
      {
        name: "description",
        content:
          "A jornada de PEDRO: treinos, hidratação e recuperação em uma ficha de RPG interativa.",
      },
      { property: "og:title", content: "Quest Log // Life RPG — Ficha de PEDRO" },
      {
        property: "og:description",
        content:
          "Transforme cada treino e cuidado diário em experiência. Uma aventura de vida real em 16 bits.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Action = "cardio" | "strength" | "water" | "sleep" | "day";
type Log = {
  id: number;
  day: number;
  text: string;
  detail: string;
  xp: number;
  kind: "gain" | "loss" | "system";
};
export type GameState = {
  stamina: number;
  strength: number;
  hydration: number;
  recovery: number;
  water: number;
  sleep: number;
  cardioHours: number;
  strengthHours: number;
  total: number;
  day: number;
  logs: Log[];
};
export const initialState: GameState = {
  stamina: 40,
  strength: 25,
  hydration: 30,
  recovery: 20,
  water: 1500,
  sleep: 6.5,
  cardioHours: 38,
  strengthHours: 64,
  total: 115,
  day: 1,
  logs: [
    {
      id: 0,
      day: 1,
      text: "Uma nova jornada começa.",
      detail: "Seu grimório está aberto. Cada pequeno cuidado conta.",
      xp: 0,
      kind: "system",
    },
  ],
};
export function getStatus(s: GameState) {
  return s.sleep >= 7.5 && s.water >= 3000
    ? "buff"
    : s.sleep < 7.5 || s.water < 2000
      ? "debuff"
      : "neutral";
}
export function applyAction(state: GameState, action: Action): GameState {
  const s = { ...state };
  let xp = 0;
  let text = "";
  let detail = "";
  let kind: Log["kind"] = "gain";
  const multiplier = getStatus(s) === "buff" ? 1.2 : getStatus(s) === "debuff" ? 0.75 : 1;
  if (action === "cardio") {
    xp = 25 * multiplier;
    s.stamina = Math.min(100, s.stamina + xp);
    s.cardioHours = 48;
    text = "PEDRO completou 15 min de corda!";
    detail = "Estímulo cardiovascular • VO₂ máx em evolução.";
  }
  if (action === "strength") {
    xp = 35 * multiplier;
    s.strength = Math.min(100, s.strength + xp);
    s.strengthHours = 72;
    text = "PEDRO concluiu 50 min de musculação!";
    detail = "Sobrecarga progressiva • um passo mais forte.";
  }
  if (action === "water") {
    if (s.water >= 3000) return state;
    s.water = Math.min(3000, s.water + 500);
    xp = 5 + (s.water === 3000 ? 10 : 0);
    s.hydration = Math.min(100, s.hydration + xp);
    text =
      s.water === 3000
        ? "Cantil completo! Meta de 3.000 ml atingida."
        : "PEDRO bebeu mais 500 ml de água.";
    detail =
      s.water === 3000
        ? "+10 XP de bônus • hidratação diária concluída."
        : "Equilíbrio hídrico • o corpo agradece.";
  }
  if (action === "sleep") {
    xp = 35;
    s.recovery = Math.min(100, s.recovery + xp);
    s.sleep = 7.75;
    text = "PEDRO recuperou as energias: 7h45 de sono.";
    detail = "Recuperação muscular • memória e disposição renovadas.";
  }
  if (action === "day") {
    s.day += 1;
    s.cardioHours = Math.max(0, s.cardioHours - 24);
    s.strengthHours = Math.max(0, s.strengthHours - 24);
    if (s.cardioHours === 0) {
      const loss = Math.min(5, s.stamina);
      s.stamina -= loss;
      xp -= loss;
    }
    if (s.strengthHours === 0) {
      const loss = Math.min(6, s.strength);
      s.strength -= loss;
      xp -= loss;
    }
    if (s.water < 2000) {
      const loss = Math.min(8, s.hydration);
      s.hydration -= loss;
      xp -= loss;
    }
    s.water = 0;
    s.sleep = 0;
    kind = "loss";
    text = "Um dia passou sem treinos ou novos cuidados.";
    detail =
      "Decaimento aplicado aos atributos vencidos. Cantil e sono reiniciados para o novo dia.";
  }
  s.total = Math.max(0, s.total + xp);
  const logs: Log[] = [{ id: (state.logs[0]?.id ?? 0) + 1, day: s.day, text, detail, xp, kind }];
  if (getStatus(s) === "buff" && getStatus(state) !== "buff")
    logs.unshift({
      id: logs[0] ? logs[0].id + 1 : 1,
      day: s.day,
      text: "Encantamento ativo: Corpo Otimizado!",
      detail: "Sono ≥ 7h30 + água ≥ 3L. Treinos concedem +20% XP.",
      xp: 0,
      kind: "system",
    });
  s.logs = [...logs, ...state.logs].slice(0, 40);
  return s;
}

const pixelPaths = {
  bolt: "M13 1H7v8H3v4h7v10h3v-8h4v-5h-6z",
  strength: "M1 8h3V5h4v5h8V5h4v3h3v8h-3v3h-4v-5H8v5H4v-3H1z",
  water: "M10 1h4v4h3v4h3v9h-3v3H7v-3H4V9h3V5h3z",
  moon: "M10 1h5v3h-5v4H7v7h3v3h7v-3h4v5h-4v3H7v-3H3v-4H1V8h3V4h6z",
};
function PixelIcon({
  type,
  className = "",
}: {
  type: keyof typeof pixelPaths;
  className?: string;
}) {
  return (
    <svg
      className={`pixel-icon ${className}`}
      viewBox="0 0 24 24"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <path d={pixelPaths[type]} fill="currentColor" />
      <path d="M8 10h3v3H8z" className="pixel-highlight" />
    </svg>
  );
}
function Avatar({ status }: { status: ReturnType<typeof getStatus> }) {
  return (
    <svg
      viewBox="0 0 96 100"
      className={`avatar-art ${status}`}
      role="img"
      aria-label={`PEDRO, aventureiro pixelado, ${status === "buff" ? "com aura esmeralda" : status === "debuff" ? "com sinais de fadiga" : "em equilíbrio"}`}
      shapeRendering="crispEdges"
    >
      <path className="avatar-scene" d="M0 0h96v100H0z" />
      <path
        className="avatar-mountains"
        d="M0 65h8v-8h8v-8h8v8h12v8h16v-8h8v-8h8v-8h8v16h8v8h12v35H0z"
      />
      <path className="avatar-stars" d="M12 15h3v3h-3zM72 12h3v3h-3zM81 31h3v3h-3zM24 28h2v2h-2z" />
      <path className="avatar-aura" d="M28 25h40v8h8v47H20V33h8z" />
      <ellipse className="avatar-ground" cx="48" cy="92" rx="27" ry="4" />
      <path
        className="avatar-outline"
        d="M34 17h25v4h7v9h4v23h-7v5h8v7h5v17h-9v13H51V82h-7v13H28V80H18V65h7v-7h9V47h-6V28h6z"
      />
      <path className="avatar-hair" d="M35 20h23v4h6v17h-7V31H40v8h-9V29h4z" />
      <path className="avatar-hair-light" d="M36 22h17v4H36zM32 30h6v6h-6z" />
      <path
        className="avatar-skin"
        d="M38 32h20v9h5v7h-5v7H40v-7h-6v-7h4zM24 66h7v13h-7zM64 68h7v12h-7z"
      />
      <path className="avatar-skin-shadow" d="M40 49h18v6H40zM57 34h3v11h-3z" />
      <path className="avatar-outline" d="M40 39h5v4h-5zM53 39h5v4h-5z" />
      <path className={status === "debuff" ? "avatar-tired" : "avatar-smile"} d="M45 47h8v3h-8z" />
      <path className="avatar-coat" d="M33 56h10v5h10v-5h10v7h5v15H28V63h5z" />
      <path className="avatar-coat-light" d="M33 58h8v19h-8zM58 59h5v18h-5z" />
      <path
        className="avatar-gold"
        d="M41 57h3v19h-3zM53 57h3v19h-3zM29 76h37v5H29zM45 76h8v6h-8z"
      />
      <path className="avatar-boots" d="M31 82h11v10H30v-5h1zM54 82h10v5h3v5H54z" />
      <path
        className="avatar-leather"
        d="M26 63h8v10h-8zM60 64h8v10h-8zM32 84h8v4h-8zM56 84h7v4h-7z"
      />
      <path className="avatar-metal" d="M72 48h4v34h-4zM66 48h15v5H66zM69 44h9v4h-9z" />
      <path className="avatar-gold" d="M72 53h4v5h-4zM72 78h4v7h-4z" />
      <path className="avatar-goggles" d="M35 27h10v7H35zM49 27h11v7H49zM45 29h4v3h-4z" />
      <path className="avatar-lens" d="M38 29h5v3h-5zM51 29h6v3h-6z" />
      {status === "buff" && (
        <path
          className="avatar-spark"
          d="M13 36h3v-3h3v3h3v3h-3v3h-3v-3h-3zM76 17h3v-3h3v3h3v3h-3v3h-3v-3h-3z"
        />
      )}
    </svg>
  );
}
function Segments({ value, tone }: { value: number; tone: string }) {
  return (
    <div
      className={`segments ${tone}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`${tone} XP`}
    >
      {Array.from({ length: 20 }, (_, i) => (
        <span key={i} className={value >= (i + 1) * 5 ? "filled" : ""} />
      ))}
    </div>
  );
}
function pretty(n: number) {
  return n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}
const sciences = [
  [
    "STAMINA · CAPACIDADE AERÓBICA",
    "Corda, caminhada e futsal estimulam a aptidão cardiorrespiratória. A consistência importa mais do que uma sessão isolada.",
  ],
  [
    "FORÇA · SOBRECARGA PROGRESSIVA",
    "Treinar com resistência e recuperar-se entre sessões favorece adaptações de força e massa muscular.",
  ],
  [
    "HIDRATAÇÃO · EQUILÍBRIO HÍDRICO",
    "A necessidade de água varia com clima, exercício e indivíduo. 3L é a meta deste personagem, não uma prescrição universal.",
  ],
  [
    "RECUPERAÇÃO · SONO RESTAURADOR",
    "Adultos geralmente precisam de 7–9 horas de sono. O descanso contribui para recuperação, atenção e desempenho.",
  ],
];
function Index() {
  const [game, setGame] = useState(initialState);
  const [sound, setSound] = useState(false);
  const [tab, setTab] = useState<"log" | "science">("log");
  const status = getStatus(game);
  const level = Math.floor(game.total / 300) + 1;
  const levelXp = game.total % 300;
  function act(action: Action) {
    setGame((s) => applyAction(s, action));
    if (sound) {
      try {
        const audio = new AudioContext();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.type = "square";
        oscillator.frequency.setValueAtTime(action === "day" ? 180 : 660, audio.currentTime);
        gain.gain.setValueAtTime(0.035, audio.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.15);
        oscillator.connect(gain);
        gain.connect(audio.destination);
        oscillator.start();
        oscillator.stop(audio.currentTime + 0.15);
        oscillator.onended = () => {
          void audio.close();
        };
      } catch {
        /* Sound is optional on unsupported browsers. */
      }
    }
  }
  const attrs = [
    {
      title: "STAMINA",
      subtitle: "Capacidade cardiovascular",
      type: "bolt" as const,
      tone: "stamina",
      value: game.stamina,
      level: "Corda · Caminhada · Futsal",
      timer: `Decay em: ${game.cardioHours}h`,
      penalty: "−5 XP se zerar",
    },
    {
      title: "FORÇA",
      subtitle: "Poder e resistência muscular",
      type: "strength" as const,
      tone: "strength",
      value: game.strength,
      level: "Treino de musculação",
      timer: `Decay em: ${game.strengthHours}h`,
      penalty: "−6 XP se zerar",
    },
    {
      title: "HIDRATAÇÃO",
      subtitle: "Seu frasco de energia vital",
      type: "water" as const,
      tone: "hydration",
      value: game.hydration,
      level: `${pretty(game.water)} / 3.000 ml`,
      timer: "Na virada do dia",
      penalty: "−8 XP se < 2.000 ml",
    },
    {
      title: "RECUPERAÇÃO",
      subtitle: "Descanso que restaura",
      type: "moon" as const,
      tone: "recovery",
      value: game.recovery,
      level:
        game.sleep === 7.75
          ? "7h45 / meta 7h30"
          : game.sleep === 6.5
            ? "6h30 / meta 7h30"
            : "0h00 / meta 7h30",
      timer: "Samsung Watch 5",
      penalty: "Meta: 7h30 de sono",
    },
  ];
  return (
    <div className="game-world">
      <header className="masthead">
        <a href="/" className="brand">
          <Swords />
          <span>
            QUEST LOG <small>// LIFE RPG</small>
          </span>
        </a>
        <div className="masthead-right">
          <span className="simulation-dot" /> SIMULAÇÃO ATIVA <span className="masthead-divider" />
          <Button
            variant="tool"
            size="icon"
            onClick={() => setSound(!sound)}
            title={sound ? "Desativar som" : "Ativar som"}
            aria-label={sound ? "Desativar som" : "Ativar som"}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </Button>
          <Button
            variant="tool"
            size="icon"
            title="Reiniciar jornada"
            aria-label="Reiniciar jornada"
            onClick={() => {
              if (window.confirm("Reiniciar a jornada e apagar os eventos desta sessão?"))
                setGame(initialState);
            }}
          >
            <RotateCcw />
          </Button>
        </div>
      </header>
      <main className="quest-page">
        <div className="page-intro">
          <div>
            <div className="eyebrow">O GRIMÓRIO DA SUA VIDA REAL</div>
            <h1>Cada dia, uma nova quest.</h1>
            <p>Cuide do seu corpo. Evolua seus atributos. Escreva sua história.</p>
          </div>
          <div className="day-stamp">
            <CalendarDays />
            <span>
              DIA DA JORNADA<strong>{String(game.day).padStart(2, "0")}</strong>
            </span>
          </div>
        </div>
        <div className="sheet-layout">
          <aside className="character-sheet framed">
            <div className="panel-ribbon">
              <Shield /> FICHA DO AVENTUREIRO <span>Ⅰ</span>
            </div>
            <div className="character-content">
              <div className="portrait-frame">
                <Avatar status={status} />
                <span className="portrait-level">NV. {level}</span>
              </div>
              <h2>PEDRO</h2>
              <div className="character-class">Artífice Híbrido</div>
              <div className="character-flourish">
                ✦ <span /> ✦
              </div>
              <div className="xp-label">
                <span>
                  NÍVEL GERAL <b>{level}</b>
                </span>
                <span>{pretty(levelXp)} / 300 XP</span>
              </div>
              <Segments value={levelXp / 3} tone="general" />
              <div className="next-level">
                Próximo nível <ChevronRight /> {level + 1}
              </div>
              <div className="status-heading">
                <Sparkles /> ENCANTAMENTOS ATIVOS
              </div>
              <div className={`status-box ${status}`}>
                <div>
                  <span className="status-gem" />
                  <strong>
                    {status === "buff"
                      ? "CORPO OTIMIZADO"
                      : status === "debuff"
                        ? "FADIGA / DESIDRATAÇÃO"
                        : "EM EQUILÍBRIO"}
                  </strong>
                </div>
                <p>
                  {status === "buff"
                    ? "+20% XP em treinos"
                    : status === "debuff"
                      ? "−25% XP em treinos"
                      : "XP padrão em treinos"}
                </p>
              </div>
              <p className="status-condition">
                {status === "buff"
                  ? "Sono restaurador e cantil cheio. Você está pronto para a aventura."
                  : "O corpo pede cuidado. Durma 7h30+ e complete seu cantil de 3L."}
              </p>
              <div className="character-footer">
                <span>ORIGEM</span>
                <b>Mundo Real</b>
                <span>ALINHAMENTO</span>
                <b>Em evolução</b>
              </div>
            </div>
          </aside>
          <section className="attributes-section">
            <div className="section-heading">
              <h2>
                <Swords /> ATRIBUTOS DO PERSONAGEM
              </h2>
              <span>3 PILARES · 4 ATRIBUTOS</span>
            </div>
            <div className="attributes-grid">
              {attrs.map((a) => (
                <article key={a.tone} className={`attribute-card framed ${a.tone}`}>
                  <div className="attribute-top">
                    <div className="attribute-emblem">
                      <PixelIcon type={a.type} />
                    </div>
                    <div>
                      <h3>{a.title}</h3>
                      <p>{a.subtitle}</p>
                    </div>
                    <span className="attribute-level">NV. 1</span>
                  </div>
                  <div className="attribute-value">
                    <strong>
                      {pretty(a.value)}
                      <small> / 100 XP</small>
                    </strong>
                    <span>
                      {a.type === "water"
                        ? "PILAR II"
                        : a.type === "moon"
                          ? "PILAR III"
                          : "PILAR I"}
                    </span>
                  </div>
                  <Segments value={a.value} tone={a.tone} />
                  {a.type === "water" ? (
                    <div className="water-gauge">
                      <div className="water-units">
                        {Array.from({ length: 6 }, (_, i) => (
                          <span key={i} className={game.water >= (i + 1) * 500 ? "filled" : ""} />
                        ))}
                      </div>
                      <div>
                        <span>0 ml</span>
                        <b>{a.level}</b>
                        <span>3.000 ml</span>
                      </div>
                    </div>
                  ) : (
                    <div className="attribute-source">
                      {a.type === "moon" ? (
                        <span className="sleep-reading">{a.level}</span>
                      ) : (
                        a.level
                      )}
                    </div>
                  )}
                  <div className="decay-note">
                    <Hourglass />
                    <span>{a.timer}</span>
                    <small>{a.penalty}</small>
                  </div>
                </article>
              ))}
            </div>
            <div className="pillar-note">
              <FlaskConical />
              <span>
                Corpo, hidratação e recuperação. <b>O equilíbrio é seu melhor equipamento.</b>
              </span>
              <span className="note-star">✦</span>
            </div>
          </section>
        </div>
        <div className="lower-layout">
          <section className="tavern">
            <div className="section-heading">
              <h2>
                <FlaskConical /> TAVERNA DE AÇÕES
              </h2>
              <span>TELEMETRIA SIMULADA</span>
            </div>
            <div className="commands-grid">
              {[
                {
                  action: "cardio" as const,
                  type: "bolt" as const,
                  origin: "WATCH 5",
                  title: "Pular Corda",
                  duration: "15 minutos",
                  xp: "+25 XP",
                  tone: "stamina",
                },
                {
                  action: "strength" as const,
                  type: "strength" as const,
                  origin: "ACADEMIA",
                  title: "Musculação",
                  duration: "50 minutos",
                  xp: "+35 XP",
                  tone: "strength",
                },
                {
                  action: "water" as const,
                  type: "water" as const,
                  origin: "CANTIL",
                  title: "Beber Água",
                  duration: "+500 ml",
                  xp: "+5 XP",
                  tone: "hydration",
                },
                {
                  action: "sleep" as const,
                  type: "moon" as const,
                  origin: "WATCH 5",
                  title: "Sono Bom",
                  duration: "7h45 de descanso",
                  xp: "+35 XP",
                  tone: "recovery",
                },
              ].map((c) => (
                <Button
                  variant="command"
                  key={c.action}
                  className={c.tone}
                  onClick={() => act(c.action)}
                  disabled={c.action === "water" && game.water >= 3000}
                >
                  <PixelIcon type={c.type} />
                  <span className="command-copy">
                    <small>{c.origin}</small>
                    <strong>{c.title}</strong>
                    <span>{c.duration}</span>
                  </span>
                  <span className="command-xp">
                    {c.action === "water" && game.water >= 3000 ? "META ✓" : c.xp}
                    <ChevronRight />
                  </span>
                </Button>
              ))}
            </div>
            <Button variant="danger" onClick={() => act("day")}>
              <Hourglass />
              <span>Simular +1 dia sem treinar / água</span>
              <ChevronRight />
            </Button>
            <div className="tavern-foot">
              <span>✦</span> Os treinos recebem o modificador do seu status ativo.
            </div>
          </section>
          <section className="grimoire framed">
            <div className="grimoire-tabs">
              <Button variant="rpg" onClick={() => setTab("log")} aria-pressed={tab === "log"}>
                <ScrollText /> LOG DE COMBATE
              </Button>
              <Button
                variant="rpg"
                onClick={() => setTab("science")}
                aria-pressed={tab === "science"}
              >
                <BookOpen /> GRIMÓRIO CIENTÍFICO
              </Button>
            </div>
            <div className="log-scroll" aria-live="polite">
              {tab === "log" ? (
                game.logs.map((l) => (
                  <div className={`log-entry ${l.kind}`} key={l.id}>
                    <span className="log-chevron">›</span>
                    <div>
                      <div className="log-meta">
                        DIA {String(l.day).padStart(2, "0")} <span>·</span>{" "}
                        {l.kind === "loss"
                          ? "PASSAGEM DO TEMPO"
                          : l.kind === "gain"
                            ? "AÇÃO REGISTRADA"
                            : "JORNADA"}
                      </div>
                      <p>{l.text}</p>
                      <small>{l.detail}</small>
                    </div>
                    {l.xp !== 0 && (
                      <strong className="log-xp">
                        {l.xp > 0 ? "+" : "−"}
                        {pretty(Math.abs(l.xp))}
                        <small>XP</small>
                      </strong>
                    )}
                  </div>
                ))
              ) : (
                <div className="science-content">
                  {sciences.map(([title, description]) => (
                    <article key={title}>
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </article>
                  ))}
                  <p className="science-disclaimer">
                    XP, bônus e decaimento são regras de jogo, não medidas clínicas. Referências
                    gerais: OMS (atividade física), AASM (sono).
                  </p>
                </div>
              )}
            </div>
            <div className="grimoire-footer">
              <span className="ink-dot" />{" "}
              {tab === "log"
                ? `${game.logs.length} eventos no grimório`
                : "CONHECIMENTO É UM ATRIBUTO"}
              <span>✦</span>
            </div>
          </section>
        </div>
        <footer className="page-footer">
          <span>
            QUEST LOG <b>//</b> LIFE RPG
          </span>
          <span>Uma aventura de verdade. Um passo de cada vez.</span>
          <span>
            CAPÍTULO I <b>✦</b> O INÍCIO
          </span>
        </footer>
      </main>
    </div>
  );
}
