import { describe, expect, it } from "vitest";

import { askLine, FOODS, trayLine } from "./food-tray";

describe("trayLine", () => {
  it("explains the hunt to an empty tray", () => {
    expect(trayLine(0)).toMatch(/^Your food tray is empty!/);
  });

  it("counts what's been found so far", () => {
    expect(trayLine(1)).toBe(
      "You have 1/8 delicacies! Find the rest of them to earn a stamp."
    );
    expect(trayLine(7)).toMatch(/^You have 7\/8 delicacies!/);
  });

  it("hands over the stamp once all eight are found", () => {
    expect(trayLine(FOODS.length)).toMatch(/Here’s a stamp as a reward\.$/);
  });
});

describe("askLine", () => {
  it("asks for the picked food once it's on the tray", () => {
    expect(
      askLine("strawberry-mini-pancakes", ["strawberry-mini-pancakes"])
    ).toBe("Do you think you can share some pancakes with me?");
  });

  it("doesn't ask for a food that hasn't been found", () => {
    expect(askLine("laksa", ["tanghulu"])).toBeNull();
  });

  it("asks for everything when the tray is full and nothing is picked", () => {
    expect(askLine(null, FOODS)).toBe(
      "Do you think you can share some yummies with me?"
    );
    expect(askLine(null, FOODS.slice(1))).toBeNull();
  });
});
