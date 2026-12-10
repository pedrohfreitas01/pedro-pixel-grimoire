import { describe, it, expect } from "vitest";
import { applyAction, getStatus, initialState } from "@/lib/quest-game";

describe("Quest Log rules", () => {
  const neutral = { ...initialState, water: 2000, sleep: 7.5 };
  it("awards 25 stamina XP for 15 minutes of rope", () => {
    expect(applyAction(neutral, "cardio").stamina).toBe(65);
  });
  it("awards 35 strength XP for 50 minutes of lifting", () => {
    expect(applyAction(neutral, "strength").strength).toBe(60);
  });
  it("requires both 7h30 sleep and 3L water for the buff", () => {
    expect(getStatus({ ...initialState, sleep: 7.5, water: 3000 })).toBe("buff");
    expect(getStatus({ ...initialState, sleep: 7.49, water: 3000 })).toBe("debuff");
    expect(getStatus({ ...initialState, sleep: 7.5, water: 2999 })).not.toBe("buff");
  });
  it("increases training XP by 20 percent with the buff", () => {
    const buff = { ...neutral, water: 3000 };
    expect(applyAction(buff, "cardio").stamina).toBe(70);
    expect(applyAction(buff, "strength").strength).toBe(67);
  });
  it("reduces training XP by 25 percent with fatigue", () => {
    expect(applyAction(initialState, "cardio").stamina).toBe(58.75);
    expect(applyAction(initialState, "strength").strength).toBe(51.25);
  });
  it("adds 500ml and 5 hydration XP per drink", () => {
    const next = applyAction(initialState, "water");
    expect(next.water).toBe(2000);
    expect(next.hydration).toBe(35);
  });
  it("awards the 10 XP bonus once when reaching 3000ml", () => {
    const next = applyAction({ ...initialState, water: 2500 }, "water");
    expect(next.water).toBe(3000);
    expect(next.hydration).toBe(45);
    expect(applyAction(next, "water")).toBe(next);
  });
  it("records 7h45 sleep and awards 35 recovery XP", () => {
    const next = applyAction(initialState, "sleep");
    expect(next.sleep).toBe(7.75);
    expect(next.recovery).toBe(55);
  });
  it("deducts 8 hydration XP at day end below 2000ml", () => {
    expect(applyAction(initialState, "day").hydration).toBe(22);
    expect(applyAction(neutral, "day").hydration).toBe(30);
  });
  it("deducts 5 stamina XP when its 38 hour timer expires", () => {
    const day2 = applyAction(neutral, "day");
    expect(day2.cardioHours).toBe(14);
    expect(day2.stamina).toBe(40);
    expect(applyAction(day2, "day").stamina).toBe(35);
  });
  it("deducts 6 strength XP when its 64 hour timer expires", () => {
    const day3 = applyAction(applyAction(neutral, "day"), "day");
    expect(day3.strengthHours).toBe(16);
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
    expect(applyAction({ ...initialState, hydration: 3 }, "day").hydration).toBe(0);
  });
});
