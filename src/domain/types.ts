export type BarType = "base_metal" | "alloy" | "mixing_alloy" | "material";

export interface Bar {
  id: string;
  name: string;
  mbPerBar: number;
  type: BarType;
}

export interface AlloyComponent {
  barId: string;
  name: string;
  minPercent: number;
  maxPercent: number;
  recommendedPercent: number;
}

export interface Alloy {
  id: string;
  name: string;
  recipeType: "tfc_alloy";
  components: AlloyComponent[];
}

export interface MixingComponent {
  barId: string;
  name: string;
  parts: number;
  percent: number;
}

export interface MixingAlloy {
  id: string;
  name: string;
  recipeType: "mixing";
  components: MixingComponent[];
}

export interface AlloysConfig {
  schemaVersion: number;
  unit: {
    barMb: number;
    description: string;
  };
  bars: Bar[];
  alloys: Alloy[];
  mixingAlloys: MixingAlloy[];
}

export interface ComponentResult {
  metal: string;
  barId: string;
  percentUsed: number;
  amountMb: number;
  amountBars: number;
  minPercent: number;
  maxPercent: number;
  isWithinRange: boolean;
}

export interface MixingComponentResult {
  metal: string;
  barId: string;
  parts: number;
  percent: number;
  amountMb: number;
  amountBars: number;
}

export interface CalculationResult {
  alloyName: string;
  alloyId: string;
  recipeType: "tfc_alloy" | "mixing";
  desiredBars: number;
  totalMb: number;
  components: ComponentResult[];
  mixingComponents: MixingComponentResult[];
  producedBars: number;
  leftoverMb: number;
  isValid: boolean;
  errors: string[];
}

export type CalculationMode = "desired-output" | "whole-bars-input";

export interface CalculationRequest {
  alloyId: string;
  mode: CalculationMode;
  desiredBars?: number;
}

export interface CauldronInput {
  barId: string;
  name: string;
  amountMb: number;
}

export interface CauldronRequest {
  alloyId: string;
  contents: CauldronInput[];
}

export interface CauldronComponentStatus {
  metal: string;
  barId: string;
  currentMb: number;
  currentPercent: number;
  minPercent: number;
  maxPercent: number;
  targetPercent: number;
  isWithinRange: boolean;
  suggestedMb: number;
  deltaMb: number;
}

export interface CauldronResult {
  alloyName: string;
  alloyId: string;
  recipeType: "tfc_alloy" | "mixing";
  totalMb: number;
  totalAfterFixMb: number;
  isValid: boolean;
  components: CauldronComponentStatus[];
  producedBars: number;
  producedBarsAfterFix: number;
  leftoverMb: number;
  suggestion: string;
  suggestionKey: "valid" | "unknown_metals" | "add_metals";
  suggestionParams?: { unknownMb?: number; unknownNames?: string[] };
}
