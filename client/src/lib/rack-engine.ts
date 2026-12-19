import { z } from "zod";

export const RACK_ENGINE = "ESTANTERIAS_EN15512_EXCEL" as const;
export const RACK_ENGINE_VERSION = "1.0.0" as const;

const positive = z.number().finite().positive();

export const rackDesignInputSchema = z.object({
  palletMassKg: positive,
  palletsPerBay: z.number().int().positive(),
  spanMm: positive,
  loadLevels: z.number().int().positive(),
  firstLevelHeightMm: positive,
  levelSpacingMm: positive,
  deflectionDivisor: positive,
  steelFyMpa: positive,
  steelEMpa: positive,
  beamIyCm4: positive,
  beamWeffCm3: positive,
  uprightAeffMm2: positive,
  uprightIyCm4: positive,
  uprightWeffCm3: positive,
  connectorStiffnessKnMPerRad: positive,
  gammaPermanent: positive,
  gammaVariable: positive,
  gammaMaterial: positive,
  beamMomentReduction: positive.default(0.85),
  bucklingChi: positive.default(0.72),
  criticalLoadFactor: positive.default(5.2),
  globalImperfectionRad: positive.default(0.0033),
});

export type RackDesignInput = z.infer<typeof rackDesignInputSchema>;
export type RackCheckStatus = "cumple_preliminar" | "no_cumple_preliminar" | "no_evaluable";

export interface RackCheck {
  code: string;
  name: string;
  demand: number | null;
  limit: number | null;
  ratio: number | null;
  unit: string;
  status: RackCheckStatus;
  criterion: string;
  source: string;
}

export interface RackDesignResult {
  engine: typeof RACK_ENGINE;
  version: typeof RACK_ENGINE_VERSION;
  tier: "calculo_preliminar";
  overallStatus: "ESTRUCTURA SEGURA (CONFORME)" | "REVISAR DISEÑO (NO CUMPLE)" | "NO EVALUABLE";
  inputs: RackDesignInput;
  actions: {
    characteristicBayLoadKn: number;
    serviceBeamLoadKn: number;
    designBayLoadKn: number;
    designBeamLoadKn: number;
    accumulatedFrameLoadKn: number;
    uprightAxialLoadKn: number;
    positioningHorizontalLoadKn: number;
    accidentalUpliftKn: number;
  };
  capacities: {
    maxBayLoadKg: number;
    maxModuleLoadKg: number;
    beamMomentResistanceKnm: number;
    uprightCompressionResistanceKn: number;
  };
  beam: {
    elasticMomentKnm: number;
    designMomentKnm: number;
    shearKn: number;
    deflectionMm: number;
    deflectionLimitMm: number;
  };
  upright: {
    secondaryMomentKnm: number;
    interactionRatio: number;
  };
  stability: {
    beta: number;
    stableLimit: number;
    imperfectionRad: number;
  };
  checks: RackCheck[];
  assumptions: string[];
  equations: string[];
  warnings: string[];
}

export type ToleranceClass = "400" | "300";
export type StorageHeightBand = "hasta_6m" | "6_a_9m" | "mas_9m";

export function getRackTolerances(toleranceClass: ToleranceClass) {
  const narrowAisle = toleranceClass === "300";
  return {
    deltaAmm: 3,
    accumulatedDeltaAT: "± 3.0n mm",
    verticalityX: narrowAisle ? "± H / 500" : "± H / 350",
    verticalityZ: narrowAisle ? "± H / 500" : "± H / 350",
    deltaDmm: narrowAisle ? 3 : 6,
    deltaEmm: narrowAisle ? 5 : 15,
    beamStraightness: "± A / 400",
    uprightStraightnessX: narrowAisle ? "± H_B / 750" : "± H_B / 400",
    uprightStraightnessZ: "± H / 500",
    twistDegPerM: 1,
  } as const;
}

export function getRackClearances(heightBand: StorageHeightBand) {
  if (heightBand === "hasta_6m") return { x1x2Mm: 75, y1y2Mm: 100, y3Mm: 150, z1z2Mm: 50 } as const;
  if (heightBand === "6_a_9m") return { x1x2Mm: 100, y1y2Mm: 125, y3Mm: 150, z1z2Mm: 50 } as const;
  return { x1x2Mm: 100, y1y2Mm: 150, y3Mm: 200, z1z2Mm: 75 } as const;
}

function check(code: string, name: string, demand: number, limit: number, unit: string, criterion: string, source: string): RackCheck {
  const ratio = limit === 0 ? Number.POSITIVE_INFINITY : demand / limit;
  return { code, name, demand, limit, ratio, unit, status: ratio <= 1 ? "cumple_preliminar" : "no_cumple_preliminar", criterion, source };
}

export function calculateRackDesign(rawInput: RackDesignInput): RackDesignResult {
  const input = rackDesignInputSchema.parse(rawInput);
  const g = 9.81;

  // These equations intentionally mirror the supplied workbook cell-by-cell.
  const characteristicBayLoadKn = input.palletMassKg * input.palletsPerBay * g / 1000;
  const serviceBeamLoadKn = characteristicBayLoadKn / 2;
  const designBayLoadKn = input.gammaVariable * characteristicBayLoadKn;
  const designBeamLoadKn = designBayLoadKn / 2;
  const accumulatedFrameLoadKn = designBayLoadKn * input.loadLevels;
  const uprightAxialLoadKn = accumulatedFrameLoadKn / 2;
  const positioningHorizontalLoadKn = 0.10 * characteristicBayLoadKn;
  const accidentalUpliftKn = 0.50;

  const maxBayLoadKg = characteristicBayLoadKn * 101.97;
  const maxModuleLoadKg = maxBayLoadKg * input.loadLevels;
  const elasticMomentKnm = designBeamLoadKn * (input.spanMm / 1000) / 8;
  const designMomentKnm = elasticMomentKnm * input.beamMomentReduction;
  const beamMomentResistanceKnm = (input.beamWeffCm3 * input.steelFyMpa / 1000) / input.gammaMaterial;
  const shearKn = designBeamLoadKn / 2;
  const deflectionMm = (5 * serviceBeamLoadKn * (input.spanMm ** 3)) /
    (384 * input.beamIyCm4 * 10000 * input.steelEMpa / 100);
  const deflectionLimitMm = input.spanMm / input.deflectionDivisor;

  const uprightCompressionResistanceKn = (input.bucklingChi * input.uprightAeffMm2 * input.steelFyMpa / 1000) / input.gammaMaterial;
  const secondaryMomentKnm = designMomentKnm * 0.15;
  const interactionRatio = (uprightAxialLoadKn / uprightCompressionResistanceKn) + (secondaryMomentKnm / beamMomentResistanceKnm);
  const beta = input.criticalLoadFactor / (input.criticalLoadFactor - 1);

  const checks: RackCheck[] = [
    check("RACK-BEAM-BENDING", "Resistencia a flexión del larguero", designMomentKnm, beamMomentResistanceKnm, "kN·m", "M_Sd / M_Rd ≤ 1", "UNE-EN 15512 Cap. 9.4 · Excel Parametros_y_Diseno!D25:D29"),
    check("RACK-BEAM-DEFLECTION", "Deformación / flecha del larguero", deflectionMm, deflectionLimitMm, "mm", "Δ ≤ L / divisor", "UNE-EN 15620 Cap. 5 · Excel Parametros_y_Diseno!D30:D33"),
    check("RACK-UPRIGHT-INTERACTION", "Resistencia y pandeo del puntal", interactionRatio, 1, "-", "N_Sd/N_b,Rd + M_z,Sd/M_Rd ≤ 1", "UNE-EN 15512 Cap. 9.7 · Excel Parametros_y_Diseno!D38:D42"),
    check("RACK-SECOND-ORDER", "Estabilidad de segundo orden", beta, 1.33, "-", "β ≤ 1,33", "UNE-EN 15512 Anexo C · Excel Parametros_y_Diseno!D45:D48"),
  ];
  const passed = checks.every(item => item.status === "cumple_preliminar");
  const overallStatus = passed ? "ESTRUCTURA SEGURA (CONFORME)" : "REVISAR DISEÑO (NO CUMPLE)";

  return {
    engine: RACK_ENGINE,
    version: RACK_ENGINE_VERSION,
    tier: "calculo_preliminar",
    overallStatus,
    inputs: input,
    actions: { characteristicBayLoadKn, serviceBeamLoadKn, designBayLoadKn, designBeamLoadKn, accumulatedFrameLoadKn, uprightAxialLoadKn, positioningHorizontalLoadKn, accidentalUpliftKn },
    capacities: { maxBayLoadKg, maxModuleLoadKg, beamMomentResistanceKnm, uprightCompressionResistanceKn },
    beam: { elasticMomentKnm, designMomentKnm, shearKn, deflectionMm, deflectionLimitMm },
    upright: { secondaryMomentKnm, interactionRatio },
    stability: { beta, stableLimit: 1.33, imperfectionRad: input.globalImperfectionRad },
    checks,
    assumptions: [
      "Se reproducen las fórmulas del libro aportado, incluyendo sus factores y conversiones internas.",
      "Dos largueros por alveolo y reparto uniforme de la carga entre ambos.",
      "El factor de reducción de momento, χ, Vcr y las propiedades de sección son entradas del usuario; no se validan automáticamente.",
      "El diagnóstico es preliminar y no constituye proyecto, certificación ni validación normativa.",
    ],
    equations: [
      "Qk = m_paleta · n_paletas · 9,81 / 1000",
      "Wd = γQ · Qk / 2",
      "MSd = (Wd · L / 8) · 0,85",
      "MRd = Weff · fy / (1000 · γM)",
      "Δ = 5 · Wser · L³ / (384 · Iy · 10000 · E / 100)",
      "Nb,Rd = χ · Aeff · fy / (1000 · γM)",
      "Interacción = NSd / Nb,Rd + Mz,Sd / MRd",
      "β = Vcr / (Vcr − 1)",
    ],
    warnings: [
      "La implementación replica el libro recibido; las referencias normativas y sus hipótesis deben ser revisadas por un técnico competente antes de usar resultados para diseño.",
      "Los valores iniciales del Excel son un ejemplo de cálculo y no se han incorporado al catálogo de fabricantes ni se consideran datos verificados.",
      "No se evalúan conexiones, placas base, anclajes, losa, acciones sísmicas ni capacidad global completa del bastidor.",
    ],
  };
}
