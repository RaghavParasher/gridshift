export type WeatherPresetId =
  | "sunny_solstice"
  | "overcast_storm"
  | "evening_heatwave"
  | "coastal_wind";

export type DispatchStrategy = "smart" | "naive";

export interface MicrogridConfig {
  weather: WeatherPresetId;
  solarCapacityKw: number;
  windCapacityKw: number;
  batteryCapacityKwh: number;
  initialSocPct: number;
  loadScalePct: number; // 50..200%
  evChargersCount: number; // 0..20
  strategy: DispatchStrategy;
  allowGridPrecharge: boolean;
}

export interface WeatherPreset {
  id: WeatherPresetId;
  name: string;
  description: string;
  cloudFactor: number; // 0.25..1.0
  avgWindMs: number; // m/s
  tempFactor: number; // boosts midday/evening AC load
}

export interface HourlyStep {
  hour: number;
  label: string;
  solarKw: number;
  windKw: number;
  renewableKw: number;
  loadKw: number;
  batteryChargeKw: number; // >0 charging into battery
  batteryDischargeKw: number; // >0 discharging to load
  gridImportKw: number; // >0 bought from utility
  curtailedKw: number; // surplus clean energy lost when battery full
  socKwh: number;
  socPct: number;
  gridCarbonGPerKwh: number;
  tariffUsdPerKwh: number;
  hourlyCo2Kg: number;
  hourlyCostUsd: number;
}

export interface SimulationSummary {
  totalLoadKwh: number;
  totalRenewableKwh: number;
  renewableServedKwh: number;
  renewableFractionPct: number;
  totalGridImportKwh: number;
  peakGridImportKw: number;
  totalCurtailedKwh: number;
  totalCo2Kg: number;
  baselineGridCo2Kg: number;
  co2SavedKg: number;
  treesEquivalentAnnual: number;
  totalCostUsd: number;
  baselineGridCostUsd: number;
  costSavedUsd: number;
  autonomyHours: number;
}

export interface UpgradeRecommendation {
  title: string;
  detail: string;
  extraCo2SavedKg: number;
  extraCostSavedUsd: number;
}

export interface SimulationResult {
  config: MicrogridConfig;
  hourly: HourlyStep[];
  summary: SimulationSummary;
  naiveComparison: SimulationSummary;
  recommendation: UpgradeRecommendation;
}
