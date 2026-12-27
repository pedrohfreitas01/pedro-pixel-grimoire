export type Action = "cardio" | "strength" | "water" | "sleep" | "day";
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
  startedAt: string;
  logs: Log[];
};
export function calculateJourneyDay(startedAt: string, now: Date = new Date()): number {
  const start = new Date(startedAt);
  if (Number.isNaN(start.getTime())) return 1;
  const startMidnight = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const nowMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((nowMidnight.getTime() - startMidnight.getTime()) / 86_400_000);
  return Math.max(1, diffDays + 1);
}
export function createInitialState(startedAt: string = new Date().toISOString()): GameState {
  return {
    stamina: 0,
    strength: 0,
    hydration: 0,
    recovery: 0,
    water: 0,
    sleep: 0,
    cardioHours: 48,
    strengthHours: 72,
    total: 0,
    day: 1,
    startedAt,
    logs: [],
  };
}
export const initialState: GameState = createInitialState();
export function getStatus(s: GameState) {
  if (s.total === 0 && s.water === 0 && s.sleep === 0 && s.logs.length === 0) {
    return "neutral";
  }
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
    text = "PEDRO completou 20 min de caminhada!";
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

export function getCareNeeds(s: GameState) {
  return {
    stamina: s.stamina,
    strength: s.strength,
    water: Math.min(100, s.water / 30),
    sleep: Math.min(100, (s.sleep / 7.5) * 100),
  };
}
export function getCareMood(s: GameState): "optimized" | "attention" | "debuff" {
  const needs = getCareNeeds(s);
  const average = (needs.stamina + needs.strength + needs.water + needs.sleep) / 4;
  if (getStatus(s) === "debuff" || s.cardioHours === 0 || s.strengthHours === 0 || average < 30)
    return "debuff";
  if (getStatus(s) === "buff" && average >= 50) return "optimized";
  return "attention";
}
