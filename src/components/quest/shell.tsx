import { Link } from "@tanstack/react-router";
import { Swords, ScrollText, Gamepad2, Volume2, VolumeX, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuest } from "./provider";
import type { ReactNode } from "react";

export function QuestShell({ children }: { children: ReactNode }) {
  const { sound, toggleSound, reset } = useQuest();
  return (
    <div className="game-world">
      <header className="masthead">
        <Link to="/" className="brand">
          <Swords />
          <span>
            QUEST LOG <small>// LIFE RPG</small>
          </span>
        </Link>
        <div className="masthead-right">
          <span className="simulation-dot" /> SIMULAÇÃO ATIVA <span className="masthead-divider" />
          <Button
            variant="tool"
            size="icon"
            onClick={toggleSound}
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
              if (window.confirm("Reiniciar a jornada e apagar os eventos desta sessão?")) reset();
            }}
          >
            <RotateCcw />
          </Button>
        </div>
      </header>
      <nav className="mode-navigation" aria-label="Modos da jornada">
        <div>
          <Button variant="mode" asChild>
            <Link to="/" activeOptions={{ exact: true }}>
              <ScrollText /> Ficha Detalhada
            </Link>
          </Button>
          <Button variant="mode" asChild>
            <Link to="/tamagotchi">
              <Gamepad2 /> Modo Tamagotchi
            </Link>
          </Button>
        </div>
      </nav>
      {children}
    </div>
  );
}
