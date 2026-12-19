import { describe, expect, it } from "vitest";
import { calculateRackDesign, getRackClearances, getRackTolerances } from "../client/src/lib/rack-engine";

const workbookExample = {
  palletMassKg: 1000, palletsPerBay: 3, spanMm: 2700, loadLevels: 4,
  firstLevelHeightMm: 1500, levelSpacingMm: 1400, deflectionDivisor: 200,
  steelFyMpa: 355, steelEMpa: 210000, beamIyCm4: 185, beamWeffCm3: 32.5,
  uprightAeffMm2: 680, uprightIyCm4: 92.4, uprightWeffCm3: 16.8,
  connectorStiffnessKnMPerRad: 115, gammaPermanent: 1.3, gammaVariable: 1.4,
  gammaMaterial: 1.1, beamMomentReduction: 0.85, bucklingChi: 0.72,
  criticalLoadFactor: 5.2, globalImperfectionRad: 0.0033,
} as const;

describe("motor de estanterías derivado del Excel", () => {
  it("reproduce las cargas y verificaciones principales del ejemplo", () => {
    const result = calculateRackDesign(workbookExample);
    expect(result.actions.characteristicBayLoadKn).toBeCloseTo(29.43, 8);
    expect(result.capacities.maxBayLoadKg).toBeCloseTo(3000.9771, 4);
    expect(result.capacities.maxModuleLoadKg).toBeCloseTo(12003.9084, 4);
    expect(result.beam.designMomentKnm).toBeCloseTo(5.909911875, 8);
    expect(result.beam.deflectionLimitMm).toBeCloseTo(13.5, 8);
    expect(result.stability.beta).toBeCloseTo(1.238095238, 8);
    expect(result.checks.every(check => check.status === "cumple_preliminar")).toBe(true);
  });

  it("expone las bandas de tolerancia y holgura del libro", () => {
    expect(getRackTolerances("400").verticalityX).toBe("± H / 350");
    expect(getRackTolerances("300").verticalityX).toBe("± H / 500");
    expect(getRackClearances("hasta_6m")).toEqual({ x1x2Mm: 75, y1y2Mm: 100, y3Mm: 150, z1z2Mm: 50 });
    expect(getRackClearances("mas_9m")).toEqual({ x1x2Mm: 100, y1y2Mm: 150, y3Mm: 200, z1z2Mm: 75 });
  });
});
