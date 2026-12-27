import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Capacitor } from "@capacitor/core";
import { useEffect, useState } from "react";
import {
  BookOpen,
  ScrollText,
  ChevronRight,
  Hourglass,
  Sparkles,
  Shield,
  FlaskConical,
  Swords,
  CalendarDays,
  Gamepad2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuest } from "@/components/quest/provider";
import { getStatus } from "@/lib/quest-game";
import { Avatar, PixelIcon, Segments, pretty } from "@/components/quest/art";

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
let didInitialNativeRedirect = false;

function Index() {
  const { game, act } = useQuest();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"log" | "science">("log");

  useEffect(() => {
    if (!didInitialNativeRedirect && Capacitor.isNativePlatform()) {
      didInitialNativeRedirect = true;
      void navigate({ to: "/tamagotchi", replace: true });
    }
  }, [navigate]);
  const status = getStatus(game);
  const level = Math.floor(game.total / 300) + 1;
  const levelXp = game.total % 300;
  const attrs = [
    {
      title: "STAMINA",
      subtitle: "Capacidade cardiovascular",
      type: "bolt" as const,
      tone: "stamina",
      value: game.stamina,
      level: "Caminhada · Corda · Futsal",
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
          <Button variant="rpg" size="sm" asChild>
            <Link to="/tamagotchi" aria-label="Voltar ao Modo Tamagotchi">
              <Gamepad2 /> Tamagotchi
            </Link>
          </Button>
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
                    {a.type === "water" ? "PILAR II" : a.type === "moon" ? "PILAR III" : "PILAR I"}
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
                    {a.type === "moon" ? <span className="sleep-reading">{a.level}</span> : a.level}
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
                title: "Caminhada",
                duration: "20 minutos",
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
  );
}
