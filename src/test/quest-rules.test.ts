import { describe, it, expect } from "vitest";
import {
  applyAction,
  calculateJourneyDay,
  createInitialState,
  getStatus,
  initialState,
} from "@/lib/quest-game";

describe("Quest Log rules", () => {
  const neutral = { ...initialState, water: 2000, sleep: 7.5 };
  const fatigued = { ...initialState, stamina: 40, strength: 25, hydration: 30, water: 1500, sleep: 6.5 };

  it("starts completely zeroed, neutral, and with no fake logs", () => {
    const fresh = createInitialState("2026-12-26T10:00:00.000Z");
    expect(fresh.stamina).toBe(0);
    expect(fresh.strength).toBe(0);
    expect(fresh.hydration).toBe(0);
    expect(fresh.recovery).toBe(0);
    expect(fresh.water).toBe(0);
    expect(fresh.sleep).toBe(0);
    expect(fresh.total).toBe(0);
    expect(fresh.day).toBe(1);
    expect(fresh.logs).toEqual([]);
    expect(getStatus(fresh)).toBe("neutral");
  });

  it("calculates journey day from startedAt calendar difference", () => {
    const start = "2026-12-20T22:00:00";
    expect(calculateJourneyDay(start, new Date("2026-12-20T23:59:00"))).toBe(1);
    expect(calculateJourneyDay(start, new Date("2026-12-21T08:00:00"))).toBe(2);
    expect(calculateJourneyDay(start, new Date("2026-12-26T12:00:00"))).toBe(7);
  });

  it("awards 25 stamina XP for 20 minutes of walking", () => {
    const next = applyAction(neutral, "cardio");
    expect(next.stamina).toBe(25);
    expect(next.logs[0]?.text).toContain("20 min de caminhada");
  });

  it("awards 35 strength XP for 50 minutes of lifting", () => {
    expect(applyAction(neutral, "strength").strength).toBe(35);
  });

  it("requires both 7h30 sleep and 3L water for the buff", () => {
    expect(getStatus({ ...fatigued, sleep: 7.5, water: 3000 })).toBe("buff");
    expect(getStatus({ ...fatigued, sleep: 7.49, water: 3000 })).toBe("debuff");
    expect(getStatus({ ...fatigued, sleep: 7.5, water: 2999 })).not.toBe("buff");
  });

  it("increases training XP by 20 percent with the buff", () => {
    const buff = { ...neutral, water: 3000 };
    expect(applyAction(buff, "cardio").stamina).toBe(30);
    expect(applyAction(buff, "strength").strength).toBe(42);
  });

  it("reduces training XP by 25 percent with fatigue", () => {
    expect(applyAction(fatigued, "cardio").stamina).toBe(58.75);
    expect(applyAction(fatigued, "strength").strength).toBe(51.25);
  });

  it("adds 500ml and 5 hydration XP per drink", () => {
    const next = applyAction(initialState, "water");
    expect(next.water).toBe(500);
    expect(next.hydration).toBe(5);
  });

  it("awards the 10 XP bonus once when reaching 3000ml", () => {
    const next = applyAction({ ...fatigued, water: 2500 }, "water");
    expect(next.water).toBe(3000);
    expect(next.hydration).toBe(45);
    expect(applyAction(next, "water")).toBe(next);
  });

  it("records 7h45 sleep and awards 35 recovery XP", () => {
    const next = applyAction(initialState, "sleep");
    expect(next.sleep).toBe(7.75);
    expect(next.recovery).toBe(35);
  });

  it("deducts 8 hydration XP at day end below 2000ml", () => {
    expect(applyAction(fatigued, "day").hydration).toBe(22);
    expect(applyAction({ ...neutral, hydration: 30 }, "day").hydration).toBe(30);
  });

  it("deducts 5 stamina XP when its 48 hour timer expires", () => {
    const start = { ...neutral, stamina: 40, cardioHours: 48 };
    const day2 = applyAction(start, "day");
    expect(day2.cardioHours).toBe(24);
    expect(day2.stamina).toBe(40);
    expect(applyAction(day2, "day").stamina).toBe(35);
  });

  it("deducts 6 strength XP when its 72 hour timer expires", () => {
    const start = { ...neutral, strength: 25, strengthHours: 72 };
    const day3 = applyAction(applyAction(start, "day"), "day");
    expect(day3.strengthHours).toBe(24);
    expect(day3.strength).toBe(25);
    expect(applyAction(day3, "day").strength).toBe(19);
  });

  it("resets water and sleep on a simulated day and restores debuff", () => {
    const next = applyAction({ ...neutral, water: 3000 }, "day");
    expect(next.water).toBe(0);
    expect(next.sleep).toBe(0);
    expect(getStatus(next)).toBe("debuff");
  });

  it("keeps all attribute XP between 0 and 100", () => {
    expect(applyAction({ ...neutral, stamina: 99 }, "cardio").stamina).toBe(100);
    expect(applyAction({ ...fatigued, hydration: 3 }, "day").hydration).toBe(0);
  });
});
