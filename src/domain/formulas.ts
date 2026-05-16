import type {
  Alloy,
  MixingAlloy,
  CalculationResult,
  ComponentResult,
  MixingComponentResult,
  CauldronInput,
  CauldronResult,
  CauldronComponentStatus,
} from "./types";
import { UNIT_MB, isWithinRange, roundTo, mbToBars } from "./shared";

export function calculateByDesiredOutput(alloy: Alloy, desiredBars: number): CalculationResult {
  const totalMb = desiredBars * UNIT_MB;
  const components: ComponentResult[] = [];
  const errors: string[] = [];

  for (const comp of alloy.components) {
    const percentUsed = comp.recommendedPercent;
    const amountMb = roundTo(totalMb * percentUsed / 100, 2);
    const amountBars = roundTo(mbToBars(amountMb), 4);
    const withinRange = isWithinRange(percentUsed, comp.minPercent, comp.maxPercent);

    if (!withinRange) {
      errors.push(`${comp.name} está fora da faixa permitida (${comp.minPercent}% a ${comp.maxPercent}%)`);
    }

    components.push({
      metal: comp.name,
      barId: comp.barId,
      percentUsed,
      amountMb,
      amountBars,
      minPercent: comp.minPercent,
      maxPercent: comp.maxPercent,
      isWithinRange: withinRange,
    });
  }

  const producedBars = Math.floor(totalMb / UNIT_MB);
  const leftoverMb = roundTo(totalMb % UNIT_MB, 2);

  return {
    alloyName: alloy.name,
    alloyId: alloy.id,
    recipeType: "tfc_alloy",
    desiredBars,
    totalMb,
    components,
    mixingComponents: [],
    producedBars,
    leftoverMb,
    isValid: errors.length === 0,
    errors,
  };
}

export function calculateByWholeBars(alloy: Alloy): CalculationResult {
  const components: ComponentResult[] = [];
  const errors: string[] = [];
  const numComponents = alloy.components.length;

  let bestTotal = 0;
  let bestCombination: { comp: typeof alloy.components[0]; bars: number }[] = [];

  const maxSearch = numComponents === 2 ? 100 : 20;

  const search = (index: number, current: number[], totalBars: number) => {
    if (index === numComponents) {
      if (totalBars === 0) return;
      const allValid = alloy.components.every((comp, i) => {
        const percent = (current[i] / totalBars) * 100;
        return isWithinRange(percent, comp.minPercent, comp.maxPercent);
      });
      if (allValid && (bestTotal === 0 || totalBars < bestTotal)) {
        bestTotal = totalBars;
        bestCombination = alloy.components.map((comp, i) => ({
          comp,
          bars: current[i],
        }));
      }
      return;
    }

    for (let bars = 1; bars <= maxSearch; bars++) {
      current[index] = bars;
      search(index + 1, current, totalBars + bars);
    }
  };

  search(0, new Array(numComponents).fill(0), 0);

  if (bestTotal === 0) {
    errors.push("Nenhuma combinação válida de barras inteiras encontrada.");
    return {
      alloyName: alloy.name,
      alloyId: alloy.id,
      recipeType: "tfc_alloy",
      desiredBars: 0,
      totalMb: 0,
      components: [],
      mixingComponents: [],
      producedBars: 0,
      leftoverMb: 0,
      isValid: false,
      errors,
    };
  }

  const totalMb = bestTotal * UNIT_MB;

  for (const item of bestCombination) {
    const percentUsed = roundTo((item.bars / bestTotal) * 100, 2);
    components.push({
      metal: item.comp.name,
      barId: item.comp.barId,
      percentUsed,
      amountMb: item.bars * UNIT_MB,
      amountBars: item.bars,
      minPercent: item.comp.minPercent,
      maxPercent: item.comp.maxPercent,
      isWithinRange: true,
    });
  }

  return {
    alloyName: alloy.name,
    alloyId: alloy.id,
    recipeType: "tfc_alloy",
    desiredBars: bestTotal,
    totalMb,
    components,
    mixingComponents: [],
    producedBars: bestTotal,
    leftoverMb: 0,
    isValid: true,
    errors,
  };
}

export function calculateMixingByDesiredOutput(alloy: MixingAlloy, desiredBars: number): CalculationResult {
  const totalMb = desiredBars * UNIT_MB;
  const mixingComponents: MixingComponentResult[] = [];

  for (const comp of alloy.components) {
    const amountMb = roundTo(totalMb * comp.percent / 100, 2);
    const amountBars = roundTo(mbToBars(amountMb), 4);

    mixingComponents.push({
      metal: comp.name,
      barId: comp.barId,
      parts: comp.parts,
      percent: comp.percent,
      amountMb,
      amountBars,
    });
  }

  return {
    alloyName: alloy.name,
    alloyId: alloy.id,
    recipeType: "mixing",
    desiredBars,
    totalMb,
    components: [],
    mixingComponents,
    producedBars: Math.floor(totalMb / UNIT_MB),
    leftoverMb: roundTo(totalMb % UNIT_MB, 2),
    isValid: true,
    errors: [],
  };
}

export function calculateMixingByWholeBars(alloy: MixingAlloy): CalculationResult {
  const totalParts = alloy.components.reduce((sum, c) => sum + c.parts, 0);
  const mixingComponents: MixingComponentResult[] = [];

  for (const comp of alloy.components) {
    mixingComponents.push({
      metal: comp.name,
      barId: comp.barId,
      parts: comp.parts,
      percent: comp.percent,
      amountMb: comp.parts * UNIT_MB,
      amountBars: comp.parts,
    });
  }

  const totalMb = totalParts * UNIT_MB;

  return {
    alloyName: alloy.name,
    alloyId: alloy.id,
    recipeType: "mixing",
    desiredBars: totalParts,
    totalMb,
    components: [],
    mixingComponents,
    producedBars: totalParts,
    leftoverMb: 0,
    isValid: true,
    errors: [],
  };
}

function buildAmountsMap(contents: CauldronInput[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const c of contents) {
    map.set(c.barId, (map.get(c.barId) ?? 0) + c.amountMb);
  }
  return map;
}

function findUnknowns(contents: CauldronInput[], knownBarIds: string[]) {
  const unknowns = contents.filter(
    (c) => c.amountMb > 0 && !knownBarIds.includes(c.barId)
  );
  return {
    metals: unknowns,
    totalMb: unknowns.reduce((s, c) => s + c.amountMb, 0),
  };
}

export function calculateCauldron(alloy: Alloy, contents: CauldronInput[]): CauldronResult {
  const amounts = buildAmountsMap(contents);
  const totalMb = contents.reduce((sum, c) => sum + c.amountMb, 0);
  const unknown = findUnknowns(contents, alloy.components.map((c) => c.barId));

  const currentValid = totalMb > 0 && unknown.totalMb === 0 && alloy.components.every((comp) => {
    const pct = ((amounts.get(comp.barId) ?? 0) / totalMb) * 100;
    return isWithinRange(pct, comp.minPercent, comp.maxPercent);
  });

  if (currentValid) {
    return {
      alloyName: alloy.name,
      alloyId: alloy.id,
      recipeType: "tfc_alloy",
      totalMb,
      totalAfterFixMb: totalMb,
      isValid: true,
      components: alloy.components.map((comp) => {
        const mb = amounts.get(comp.barId) ?? 0;
        return {
          metal: comp.name, barId: comp.barId,
          currentMb: mb, currentPercent: roundTo((mb / totalMb) * 100, 2),
          minPercent: comp.minPercent, maxPercent: comp.maxPercent,
          targetPercent: comp.recommendedPercent,
          isWithinRange: true, suggestedMb: mb, deltaMb: 0,
        };
      }),
      producedBars: Math.floor(totalMb / UNIT_MB),
      producedBarsAfterFix: Math.floor(totalMb / UNIT_MB),
      leftoverMb: roundTo(totalMb % UNIT_MB, 2),
      suggestion: "",
      suggestionKey: "valid",
    };
  }

  if (unknown.totalMb > 0) {
    const barIds = unknown.metals.map((m) => m.barId);
    return {
      alloyName: alloy.name, alloyId: alloy.id, recipeType: "tfc_alloy",
      totalMb, totalAfterFixMb: totalMb, isValid: false,
      components: alloy.components.map((comp) => {
        const mb = amounts.get(comp.barId) ?? 0;
        return {
          metal: comp.name, barId: comp.barId,
          currentMb: mb, currentPercent: totalMb > 0 ? roundTo((mb / totalMb) * 100, 2) : 0,
          minPercent: comp.minPercent, maxPercent: comp.maxPercent,
          targetPercent: comp.recommendedPercent,
          isWithinRange: false, suggestedMb: mb, deltaMb: 0,
        };
      }),
      producedBars: 0, producedBarsAfterFix: 0, leftoverMb: 0,
      suggestion: "",
      suggestionKey: "unknown_metals",
      suggestionParams: { unknownMb: unknown.totalMb, unknownNames: barIds },
    };
  }

  // Iteratively find the smallest total where each component fits its recommended %
  let T = 0;
  for (const comp of alloy.components) {
    const mb = amounts.get(comp.barId) ?? 0;
    if (mb > 0 && comp.maxPercent > 0) T = Math.max(T, (mb / comp.maxPercent) * 100);
  }
  T = Math.max(T, totalMb);

  for (let iter = 0; iter < 100; iter++) {
    let newT = 0;
    for (const comp of alloy.components) {
      newT += Math.max(amounts.get(comp.barId) ?? 0, T * comp.recommendedPercent / 100);
    }
    if (Math.abs(newT - T) < 0.01) break;
    T = newT;
  }

  const components: CauldronComponentStatus[] = [];
  let actualTotal = 0;
  for (const comp of alloy.components) {
    const current = amounts.get(comp.barId) ?? 0;
    const suggested = roundTo(Math.max(current, T * comp.recommendedPercent / 100), 2);
    actualTotal += suggested;
    components.push({
      metal: comp.name, barId: comp.barId,
      currentMb: current, currentPercent: totalMb > 0 ? roundTo((current / totalMb) * 100, 2) : 0,
      minPercent: comp.minPercent, maxPercent: comp.maxPercent,
      targetPercent: comp.recommendedPercent,
      isWithinRange: false, suggestedMb: suggested, deltaMb: roundTo(suggested - current, 2),
    });
  }
  actualTotal = roundTo(actualTotal, 2);

  for (const comp of components) {
    const pct = actualTotal > 0 ? (comp.suggestedMb / actualTotal) * 100 : 0;
    comp.isWithinRange = isWithinRange(pct, comp.minPercent, comp.maxPercent);
  }

  return {
    alloyName: alloy.name, alloyId: alloy.id, recipeType: "tfc_alloy",
    totalMb, totalAfterFixMb: actualTotal, isValid: false, components,
    producedBars: Math.floor(totalMb / UNIT_MB),
    producedBarsAfterFix: Math.floor(actualTotal / UNIT_MB),
    leftoverMb: roundTo(actualTotal % UNIT_MB, 2),
    suggestion: "",
    suggestionKey: "add_metals",
  };
}

export function calculateCauldronMixing(alloy: MixingAlloy, contents: CauldronInput[]): CauldronResult {
  const amounts = buildAmountsMap(contents);
  const totalMb = contents.reduce((sum, c) => sum + c.amountMb, 0);
  const unknown = findUnknowns(contents, alloy.components.map((c) => c.barId));

  // Tolerance: mixing alloys use fixed ratios, allow ±1% for rounding
  const TOLERANCE = 1;

  const currentValid = totalMb > 0 && unknown.totalMb === 0 && alloy.components.every((comp) => {
    const pct = ((amounts.get(comp.barId) ?? 0) / totalMb) * 100;
    return Math.abs(pct - comp.percent) <= TOLERANCE;
  });

  if (currentValid) {
    return {
      alloyName: alloy.name, alloyId: alloy.id, recipeType: "mixing",
      totalMb, totalAfterFixMb: totalMb, isValid: true,
      components: alloy.components.map((comp) => {
        const mb = amounts.get(comp.barId) ?? 0;
        return {
          metal: comp.name, barId: comp.barId,
          currentMb: mb, currentPercent: roundTo((mb / totalMb) * 100, 2),
          minPercent: comp.percent, maxPercent: comp.percent,
          targetPercent: comp.percent,
          isWithinRange: true, suggestedMb: mb, deltaMb: 0,
        };
      }),
      producedBars: Math.floor(totalMb / UNIT_MB),
      producedBarsAfterFix: Math.floor(totalMb / UNIT_MB),
      leftoverMb: roundTo(totalMb % UNIT_MB, 2),
      suggestion: "",
      suggestionKey: "valid",
    };
  }

  if (unknown.totalMb > 0) {
    const barIds = unknown.metals.map((m) => m.barId);
    return {
      alloyName: alloy.name, alloyId: alloy.id, recipeType: "mixing",
      totalMb, totalAfterFixMb: totalMb, isValid: false,
      components: alloy.components.map((comp) => {
        const mb = amounts.get(comp.barId) ?? 0;
        return {
          metal: comp.name, barId: comp.barId,
          currentMb: mb, currentPercent: totalMb > 0 ? roundTo((mb / totalMb) * 100, 2) : 0,
          minPercent: comp.percent, maxPercent: comp.percent,
          targetPercent: comp.percent,
          isWithinRange: false, suggestedMb: mb, deltaMb: 0,
        };
      }),
      producedBars: 0, producedBarsAfterFix: 0, leftoverMb: 0,
      suggestion: "",
      suggestionKey: "unknown_metals",
      suggestionParams: { unknownMb: unknown.totalMb, unknownNames: barIds },
    };
  }

  // Mixing alloys have exact ratios. Find smallest T where each current amount fits.
  // For each component: current_i <= T * percent_i / 100
  // So T >= current_i / (percent_i / 100) for all i
  let T = 0;
  for (const comp of alloy.components) {
    const mb = amounts.get(comp.barId) ?? 0;
    if (mb > 0 && comp.percent > 0) {
      T = Math.max(T, (mb / comp.percent) * 100);
    }
  }
  T = Math.max(T, totalMb);

  const components: CauldronComponentStatus[] = [];
  let actualTotal = 0;
  for (const comp of alloy.components) {
    const current = amounts.get(comp.barId) ?? 0;
    const suggested = roundTo(Math.max(current, T * comp.percent / 100), 2);
    actualTotal += suggested;
    components.push({
      metal: comp.name, barId: comp.barId,
      currentMb: current, currentPercent: totalMb > 0 ? roundTo((current / totalMb) * 100, 2) : 0,
      minPercent: comp.percent, maxPercent: comp.percent,
      targetPercent: comp.percent,
      isWithinRange: false, suggestedMb: suggested, deltaMb: roundTo(suggested - current, 2),
    });
  }
  actualTotal = roundTo(actualTotal, 2);

  for (const comp of components) {
    const pct = actualTotal > 0 ? (comp.suggestedMb / actualTotal) * 100 : 0;
    comp.isWithinRange = Math.abs(pct - comp.targetPercent) <= TOLERANCE;
  }

  return {
    alloyName: alloy.name, alloyId: alloy.id, recipeType: "mixing",
    totalMb, totalAfterFixMb: actualTotal, isValid: false, components,
    producedBars: Math.floor(totalMb / UNIT_MB),
    producedBarsAfterFix: Math.floor(actualTotal / UNIT_MB),
    leftoverMb: roundTo(actualTotal % UNIT_MB, 2),
    suggestion: "",
    suggestionKey: "add_metals",
  };
}
