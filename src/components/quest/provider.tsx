import { createContext, useContext, useState, type ReactNode } from "react";
import { applyAction, initialState, type Action, type GameState } from "@/lib/quest-game";

type QuestContextValue = {
  game: GameState;
  act: (action: Action) => void;
  sound: boolean;
  toggleSound: () => void;
  reset: () => void;
};
const QuestContext = createContext<QuestContextValue | null>(null);
export function QuestProvider({ children }: { children: ReactNode }) {
  const [game, setGame] = useState(initialState);
  const [sound, setSound] = useState(false);
  function act(action: Action) {
    setGame((s) => applyAction(s, action));
    if (!sound) return;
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
      /* Audio is optional. */
    }
  }
  return (
    <QuestContext.Provider
      value={{
        game,
        act,
        sound,
        toggleSound: () => setSound((s) => !s),
        reset: () => setGame(initialState),
      }}
    >
      {children}
    </QuestContext.Provider>
  );
}
export function useQuest() {
  const context = useContext(QuestContext);
  if (!context) throw new Error("QuestProvider is required");
  return context;
}
