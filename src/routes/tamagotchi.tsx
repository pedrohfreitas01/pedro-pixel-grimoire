import { createFileRoute, Link } from "@tanstack/react-router";
import { ScrollText } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useQuest } from "@/components/quest/provider";
import { PixelRoom, Plumbob } from "@/components/quest/room";
import { PixelIcon, pretty } from "@/components/quest/art";
import { Button } from "@/components/ui/button";
import { applyAction, getCareMood, getCareNeeds, type Action } from "@/lib/quest-game";

export const Route = createFileRoute("/tamagotchi")({
  head: () => ({
    meta: [
      { title: "Modo Tamagotchi — PEDRO // Quest Log" },
      {
        name: "description",
        content:
          "Cuide de PEDRO no seu quarto pixelado: água, treino e sono com ações rápidas e atributos sincronizados.",
      },
      { property: "og:title", content: "Modo Tamagotchi — PEDRO // Quest Log" },
      {
        property: "og:description",
        content:
          "Uma aventura de bolso em 16 bits. Cuide do seu personagem e acompanhe seu humor em tempo real.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Tamagotchi,
});
const careActions = [
  { action: "water", icon: "water", label: "+500ml", tone: "hydration" },
  { action: "cardio", icon: "bolt", label: "Caminhada 20m", tone: "stamina" },
  { action: "strength", icon: "strength", label: "Treino", tone: "strength" },
  { action: "sleep", icon: "moon", label: "Dormi Bem", tone: "recovery" },
] as const;
function Tamagotchi() {
  const { game, act } = useQuest();
  const [feedback, setFeedback] = useState<{ action: Action; xp: number; sequence: number } | null>(
    null,
  );
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sequence = useRef(0);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const needs = getCareNeeds(game);
  const mood = getCareMood(game);
  const level = Math.floor(game.total / 300) + 1;
  const moodLabel =
    mood === "optimized"
      ? "CORPO OTIMIZADO"
      : mood === "attention"
        ? "ATENÇÃO"
        : "PRECISA DE CUIDADO";
  function care(action: Action) {
    const next = applyAction(game, action);
    if (next === game) return;
    act(action);
    sequence.current += 1;
    setFeedback({ action, xp: next.total - game.total, sequence: sequence.current });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setFeedback(null), 1500);
  }
  const bars = [
    {
      label: "Stamina",
      icon: "bolt" as const,
      value: needs.stamina,
      display: `${pretty(needs.stamina)}%`,
      tone: "stamina",
    },
    {
      label: "Força",
      icon: "strength" as const,
      value: needs.strength,
      display: `${pretty(needs.strength)}%`,
      tone: "strength",
    },
    {
      label: "Água",
      icon: "water" as const,
      value: needs.water,
      display: `${pretty(game.water / 1000)}L / 3L`,
      tone: "hydration",
    },
    {
      label: "Sono",
      icon: "moon" as const,
      value: needs.sleep,
      display: `${Math.round(needs.sleep)}%`,
      tone: "recovery",
    },
  ];
  return (
    <main className="pocket-page">
      <div className="pocket-heading">
        <span className="eyebrow">SUA AVENTURA DE BOLSO</span>
        <h1>Modo Tamagotchi</h1>
      </div>
      <section className={`pocket-console mood-${mood}`} aria-label="Tamagotchi de PEDRO">
        <div className="console-top">
          <span>
            QUEST LOG <b>✦</b> POCKET
          </span>
          <span className="console-power">
            <i /> ON
          </span>
        </div>
        <div className="console-screen">
          <div className="pocket-status">
            <Plumbob />
            <span role="status">{moodLabel}</span>
            <span className="pocket-day">DIA {String(game.day).padStart(2, "0")}</span>
          </div>
          <div className="room-viewport">
            <PixelRoom
              game={game}
              action={feedback?.action ?? null}
              sequence={feedback?.sequence ?? 0}
            />
            {feedback && (
              <span
                key={feedback.sequence}
                className={`floating-xp ${careActions.find((a) => a.action === feedback.action)?.tone ?? ""}`}
              >
                +{pretty(feedback.xp)} XP
              </span>
            )}
          </div>
          <div className="pocket-character">
            <strong>PEDRO</strong>
            <span>Artífice Híbrido</span>
            <b>NV. {level}</b>
          </div>
        </div>
        <div className="pocket-needs">
          {bars.map((bar) => (
            <div className={`pocket-need ${bar.tone}`} key={bar.label}>
              <div>
                <PixelIcon type={bar.icon} />
                <span>{bar.label}</span>
                <b>{bar.display}</b>
              </div>
              <div
                className="need-track"
                role="progressbar"
                aria-label={bar.label}
                aria-valuenow={Number(bar.value.toFixed(2))}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
                  <rect width={bar.value} height="8" />
                </svg>
              </div>
            </div>
          ))}
        </div>
        <div className="care-actions">
          {careActions.map((a) => (
            <Button
              key={a.action}
              variant="care"
              className={a.tone}
              onClick={() => care(a.action)}
              disabled={a.action === "water" && game.water >= 3000}
              aria-label={a.label}
            >
              <PixelIcon type={a.icon} />
              <span>{a.label}</span>
            </Button>
          ))}
        </div>
        <div className="console-bottom">
          <Button variant="rpg" size="sm" asChild>
            <Link to="/" aria-label="Abrir Ficha Detalhada">
              <ScrollText /> Ficha Detalhada
            </Link>
          </Button>
          <span className="speaker-slots" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>
      </section>
      <div className="pocket-feedback" aria-live="polite">
        {feedback
          ? `+${pretty(feedback.xp)} XP · ${feedback.action === "water" ? "Cantil abastecido!" : feedback.action === "sleep" ? "Energias renovadas!" : feedback.action === "cardio" ? "Um salto de evolução!" : "Mais forte a cada dia!"}`
          : mood === "optimized"
            ? "✦ Corpo otimizado · +20% XP em treinos"
            : "✦ Um pequeno cuidado faz toda a diferença."}
      </div>
    </main>
  );
}
