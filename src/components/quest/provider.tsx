import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { applyAction, initialState, type Action, type GameState } from "@/lib/quest-game";
import { supabase } from "@/lib/supabase";

const CHARACTER_ID = "pedro";
const CACHE_KEY = "gamelifexp_state_cache";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function readCachedState(): GameState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      typeof parsed.stamina !== "number" ||
      typeof parsed.strength !== "number" ||
      typeof parsed.hydration !== "number" ||
      typeof parsed.recovery !== "number" ||
      typeof parsed.total !== "number" ||
      typeof parsed.day !== "number" ||
      !Array.isArray(parsed.logs)
    ) {
      return null;
    }
    return parsed as GameState;
  } catch {
    return null;
  }
}

function writeCachedState(state: GameState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(state));
  } catch {
    /* localStorage pode estar indisponível */
  }
}

function clearCachedState() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CACHE_KEY);
  } catch {
    /* localStorage pode estar indisponível */
  }
}

type QuestContextValue = {
  game: GameState;
  act: (action: Action) => void;
  sound: boolean;
  toggleSound: () => void;
  reset: () => void;
};

const QuestContext = createContext<QuestContextValue | null>(null);

async function saveStateToSupabase(next: GameState, newLogs: GameState["logs"]) {
  if (!supabase) return;
  const now = new Date().toISOString();

  const { error: statsError } = await supabase.from("character_stats").upsert(
    {
      id: CHARACTER_ID,
      stamina: next.stamina,
      strength: next.strength,
      hydration: next.hydration,
      recovery: next.recovery,
      cardio_hours: next.cardioHours,
      strength_hours: next.strengthHours,
      total: next.total,
      day: next.day,
      updated_at: now,
    },
    { onConflict: "id" },
  );
  if (statsError) {
    console.warn("[Supabase] Falha ao salvar character_stats:", statsError.message);
    return;
  }

  const { error: dailyError } = await supabase.from("daily_summary").upsert(
    {
      character_id: CHARACTER_ID,
      day: next.day,
      water: next.water,
      sleep: next.sleep,
      updated_at: now,
    },
    { onConflict: "character_id,day" },
  );
  if (dailyError) {
    console.warn("[Supabase] Falha ao salvar daily_summary:", dailyError.message);
  }

  if (newLogs.length > 0) {
    const { error: logsError } = await supabase.from("combat_logs").insert(
      newLogs.map((log) => ({
        character_id: CHARACTER_ID,
        day: log.day,
        text: log.text,
        detail: log.detail,
        xp: log.xp,
        kind: log.kind,
      })),
    );
    if (logsError) {
      console.warn("[Supabase] Falha ao salvar combat_logs:", logsError.message);
    }
  }
}

async function resetStateInSupabase() {
  if (!supabase) return;
  await supabase.from("combat_logs").delete().eq("character_id", CHARACTER_ID);
  await supabase.from("daily_summary").delete().eq("character_id", CHARACTER_ID);
  await saveStateToSupabase(initialState, initialState.logs);
}

export function QuestProvider({ children }: { children: ReactNode }) {
  const [game, setGame] = useState<GameState>(initialState);
  const [ready, setReady] = useState<boolean>(() => !supabase);
  const [sound, setSound] = useState(false);
  const gameRef = useRef<GameState>(game);
  gameRef.current = game;

  // Hidrata imediatamente do localStorage antes da pintura no cliente
  useIsomorphicLayoutEffect(() => {
    const cached = readCachedState();
    if (cached) {
      gameRef.current = cached;
      setGame(cached);
      setReady(true);
    }
  }, []);

  // Sincroniza em background com o Supabase e atualiza UI + cache
  useEffect(() => {
    if (!supabase) return;
    let active = true;

    async function loadFromSupabase() {
      if (!supabase) return;
      try {
        const { data: stats, error: statsError } = await supabase
          .from("character_stats")
          .select("*")
          .eq("id", CHARACTER_ID)
          .maybeSingle();

        if (statsError) {
          console.warn("[Supabase] Falha ao carregar character_stats:", statsError.message);
          return;
        }

        if (!stats) {
          await saveStateToSupabase(initialState, initialState.logs);
          if (!active) return;
          writeCachedState(initialState);
          return;
        }

        const [{ data: daily }, { data: logs }] = await Promise.all([
          supabase
            .from("daily_summary")
            .select("*")
            .eq("character_id", CHARACTER_ID)
            .eq("day", stats.day)
            .maybeSingle(),
          supabase
            .from("combat_logs")
            .select("id, day, text, detail, xp, kind")
            .eq("character_id", CHARACTER_ID)
            .order("id", { ascending: false })
            .limit(40),
        ]);

        if (!active) return;

        const hydrated: GameState = {
          stamina: Number(stats.stamina),
          strength: Number(stats.strength),
          hydration: Number(stats.hydration),
          recovery: Number(stats.recovery),
          cardioHours: Number(stats.cardio_hours),
          strengthHours: Number(stats.strength_hours),
          total: Number(stats.total),
          day: Number(stats.day),
          water: daily ? Number(daily.water) : 0,
          sleep: daily ? Number(daily.sleep) : 0,
          logs:
            logs && logs.length > 0
              ? logs.map((row) => ({
                  id: Number(row.id),
                  day: Number(row.day),
                  text: String(row.text),
                  detail: String(row.detail),
                  xp: Number(row.xp),
                  kind: row.kind as GameState["logs"][number]["kind"],
                }))
              : initialState.logs,
        };

        gameRef.current = hydrated;
        setGame(hydrated);
        writeCachedState(hydrated);
      } finally {
        if (active) setReady(true);
      }
    }

    void loadFromSupabase();
    return () => {
      active = false;
    };
  }, []);

  function act(action: Action) {
    const prev = gameRef.current;
    const next = applyAction(prev, action);
    if (next !== prev) {
      gameRef.current = next;
      setGame(next);
      writeCachedState(next);
      const prevTopId = prev.logs[0]?.id ?? -1;
      const newLogs = next.logs.filter((log) => log.id > prevTopId).reverse();
      void saveStateToSupabase(next, newLogs);
    }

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

  function reset() {
    clearCachedState();
    gameRef.current = initialState;
    setGame(initialState);
    void resetStateInSupabase();
  }

  return (
    <QuestContext.Provider
      value={{
        game,
        act,
        sound,
        toggleSound: () => setSound((s) => !s),
        reset,
      }}
    >
      {ready ? (
        children
      ) : (
        <div
          className="quest-page"
          role="status"
          aria-live="polite"
          style={{
            minHeight: "60vh",
            display: "grid",
            placeItems: "center",
            opacity: 0.75,
            fontSize: "0.95rem",
          }}
        >
          Carregando grimório...
        </div>
      )}
    </QuestContext.Provider>
  );
}

export function useQuest() {
  const context = useContext(QuestContext);
  if (!context) throw new Error("QuestProvider is required");
  return context;
}
