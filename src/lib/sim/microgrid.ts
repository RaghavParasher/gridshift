import type {
  DispatchStrategy,
  HourlyStep,
  MicrogridConfig,
  SimulationResult,
  SimulationSummary,
  UpgradeRecommendation,
  WeatherPreset,
  WeatherPresetId
} from "./types.ts";

export const WEATHER_PRESETS: Record<WeatherPresetId, WeatherPreset> = {
  sunny_solstice: {
    id: "sunny_solstice",
    name: "Sunny Summer",
    description: "Clear sky peak irradiance with moderate afternoon breeze.",
    cloudFactor: 1.0,
    avgWindMs: 5.8,
    tempFactor: 1.05
  },
  evening_heatwave: {
    id: "evening_heatwave",
    name: "Peak Heatwave",
    description: "Strong solar plus heavy afternoon/evening cooling demand.",
    cloudFactor: 0.92,
    avgWindMs: 4.5,
    tempFactor: 1.28
  },
  overcast_storm: {
    id: "overcast_storm",
    name: "Overcast & Gusty",
    description: "Heavy cloud cover attenuates solar while storm winds surge.",
    cloudFactor: 0.34,
    avgWindMs: 10.6,
    tempFactor: 0.94
  },
  coastal_wind: {
    id: "coastal_wind",
    name: "Coastal Night Wind",
    description: "Balanced daytime sun with strong evening offshore wind.",
    cloudFactor: 0.78,
    avgWindMs: 9.2,
    tempFactor: 0.98
  }
};

export const DEFAULT_CONFIG: MicrogridConfig = {
  weather: "evening_heatwave",
  solarCapacityKw: 120,
  windCapacityKw: 55,
  batteryCapacityKwh: 220,
  initialSocPct: 35,
  loadScalePct: 100,
  evChargersCount: 6,
  strategy: "smart",
  allowGridPrecharge: true
};

// Realistic 24h regional grid carbon intensity (gCO2/kWh) — duck curve dips at solar noon, spikes 17:00-21:00
const GRID_CARBON_BY_HOUR = [
  410, 395, 385, 380, 390, 420,
  450, 440, 380, 310, 245, 210,
  195, 205, 235, 300, 410, 560,
  640, 665, 630, 540, 470, 430
];

// Time-of-Use utility tariff ($/kWh)
const TARIFF_BY_HOUR = [
  0.11, 0.11, 0.10, 0.10, 0.11, 0.12,
  0.15, 0.16, 0.16, 0.14, 0.12, 0.11,
  0.11, 0.12, 0.13, 0.16, 0.24, 0.34,
  0.38, 0.38, 0.34, 0.25, 0.16, 0.12
];

// Base campus/neighborhood load shape (kW)
const BASE_LOAD_BY_HOUR = [
  28, 25, 24, 23, 25, 31,
  44, 62, 76, 82, 84, 86,
  83, 81, 80, 84, 94, 112,
  124, 120, 106, 84, 56, 38
];

export function computeSolarKw(
  hour: number,
  capacityKw: number,
  cloudFactor: number
): number {
  if (hour <= 5 || hour >= 19 || capacityKw <= 0) return 0;
  const phase = ((hour - 5.5) / 13) * Math.PI;
  if (phase <= 0 || phase >= Math.PI) return 0;
  const irradiance = Math.pow(Math.sin(phase), 1.35);
  return Number((capacityKw * irradiance * cloudFactor).toFixed(2));
}

export function computeWindKw(
  hour: number,
  capacityKw: number,
  avgWindMs: number
): number {
  if (capacityKw <= 0) return 0;
  // Diurnal coastal/thermal wind modulation
  const modulation = 1 + 0.22 * Math.cos(((hour - 20) / 24) * 2 * Math.PI);
  const v = avgWindMs * modulation;
  const vIn = 3.0;
  const vRated = 12.0;
  const vOut = 25.0;

  if (v < vIn || v > vOut) return 0;
  const ratio = Math.min(
    1,
    Math.max(0, (Math.pow(v, 3) - Math.pow(vIn, 3)) / (Math.pow(vRated, 3) - Math.pow(vIn, 3)))
  );
  return Number((capacityKw * ratio).toFixed(2));
}

export function computeLoadKw(
  hour: number,
  config: MicrogridConfig,
  preset: WeatherPreset
): number {
  const base = BASE_LOAD_BY_HOUR[hour] * (config.loadScalePct / 100);
  // Temp factor affects daytime/evening HVAC most
  const hvacMultiplier = hour >= 11 && hour <= 21 ? preset.tempFactor : 1.0;
  // EV fleet charging concentrates 17:00-22:00 (and light midday office charging)
  const evEveningFactor = hour >= 17 && hour <= 22 ? 4.8 : hour >= 9 && hour <= 16 ? 1.4 : 0.4;
  const evLoad = config.evChargersCount * evEveningFactor;
  return Number((base * hvacMultiplier + evLoad).toFixed(2));
}

function runSingleStrategy(
  config: MicrogridConfig,
  strategy: DispatchStrategy
): { hourly: HourlyStep[]; summary: SimulationSummary } {
  const preset = WEATHER_PRESETS[config.weather];
  const eta = Math.sqrt(0.9); // 90% round-trip efficiency
  const cap = Math.max(0, config.batteryCapacityKwh);
  const minSoc = cap * 0.1;
  const maxRateKw = cap * 0.5; // 0.5C charge/discharge inverter limit

  let soc = Math.min(cap, Math.max(minSoc, (cap * config.initialSocPct) / 100));

  const hourly: HourlyStep[] = [];
  let totalLoadKwh = 0;
  let totalRenewableKwh = 0;
  let totalGridImportKwh = 0;
  let peakGridImportKw = 0;
  let totalCurtailedKwh = 0;
  let totalCo2Kg = 0;
  let baselineGridCo2Kg = 0;
  let totalCostUsd = 0;
  let baselineGridCostUsd = 0;
  let autonomyHours = 0;

  for (let hour = 0; hour < 24; hour++) {
    const solarKw = computeSolarKw(hour, config.solarCapacityKw, preset.cloudFactor);
    const windKw = computeWindKw(hour, config.windCapacityKw, preset.avgWindMs);
    const renewableKw = Number((solarKw + windKw).toFixed(2));
    const loadKw = computeLoadKw(hour, config, preset);
    const gridCo2 = GRID_CARBON_BY_HOUR[hour];
    const tariff = TARIFF_BY_HOUR[hour];

    let batteryChargeKw = 0;
    let batteryDischargeKw = 0;
    let gridImportKw = 0;
    let curtailedKw = 0;

    const netSurplus = renewableKw - loadKw;

    if (netSurplus >= 0) {
      // Renewable surplus: charge battery first, curtail excess
      const maxChargeRoom = cap > 0 ? (cap - soc) / eta : 0;
      batteryChargeKw = Math.min(netSurplus, maxRateKw, Math.max(0, maxChargeRoom));
      soc += batteryChargeKw * eta;
      curtailedKw = Math.max(0, netSurplus - batteryChargeKw);
    } else {
      const deficit = -netSurplus;
      const availableEnergy = Math.max(0, (soc - minSoc) * eta);
      const isPeakCarbonHour = gridCo2 >= 430 || (hour >= 17 && hour <= 21);

      if (strategy === "naive") {
        batteryDischargeKw = Math.min(deficit, maxRateKw, availableEnergy);
        soc -= batteryDischargeKw / eta;
        gridImportKw = Math.max(0, deficit - batteryDischargeKw);
      } else {
        // SMART DISPATCH:
        // 1) During high-carbon/tariff peak hours, discharge aggressively to shave fossil grid import.
        // 2) Outside peak hours, preserve battery reserve above 55% for evening peak shaving;
        //    opportunistically pre-charge from cleaner off-peak grid (<= 310 gCO2/kWh) if enabled.
        if (isPeakCarbonHour) {
          batteryDischargeKw = Math.min(deficit, maxRateKw, availableEnergy);
          soc -= batteryDischargeKw / eta;
          gridImportKw = Math.max(0, deficit - batteryDischargeKw);
        } else {
          const reserveFloor = Math.max(minSoc, cap * 0.55);
          const aboveReserve = Math.max(0, (soc - reserveFloor) * eta);
          batteryDischargeKw = Math.min(deficit, maxRateKw, aboveReserve);
          soc -= batteryDischargeKw / eta;
          gridImportKw = Math.max(0, deficit - batteryDischargeKw);

          if (
            config.allowGridPrecharge &&
            cap > 0 &&
            gridCo2 <= 310 &&
            soc < cap * 0.85
          ) {
            const targetRoom = (cap * 0.85 - soc) / eta;
            const gridCharge = Math.min(maxRateKw * 0.45, Math.max(0, targetRoom));
            batteryChargeKw += gridCharge;
            soc += gridCharge * eta;
            gridImportKw += gridCharge;
          }
        }
      }
    }

    if (gridImportKw <= 0.05) {
      autonomyHours += 1;
    }

    const hourlyCo2Kg = (gridImportKw * gridCo2) / 1000;
    const hourlyCostUsd = gridImportKw * tariff;

    totalLoadKwh += loadKw;
    totalRenewableKwh += renewableKw;
    totalGridImportKwh += gridImportKw;
    peakGridImportKw = Math.max(peakGridImportKw, gridImportKw);
    totalCurtailedKwh += curtailedKw;
    totalCo2Kg += hourlyCo2Kg;
    baselineGridCo2Kg += (loadKw * gridCo2) / 1000;
    totalCostUsd += hourlyCostUsd;
    baselineGridCostUsd += loadKw * tariff;

    hourly.push({
      hour,
      label: `${String(hour).padStart(2, "0")}:00`,
      solarKw,
      windKw,
      renewableKw,
      loadKw,
      batteryChargeKw: Number(batteryChargeKw.toFixed(2)),
      batteryDischargeKw: Number(batteryDischargeKw.toFixed(2)),
      gridImportKw: Number(gridImportKw.toFixed(2)),
      curtailedKw: Number(curtailedKw.toFixed(2)),
      socKwh: Number(soc.toFixed(2)),
      socPct: cap > 0 ? Number(((soc / cap) * 100).toFixed(1)) : 0,
      gridCarbonGPerKwh: gridCo2,
      tariffUsdPerKwh: tariff,
      hourlyCo2Kg: Number(hourlyCo2Kg.toFixed(2)),
      hourlyCostUsd: Number(hourlyCostUsd.toFixed(2))
    });
  }

  const renewableServedKwh = Math.max(0, totalLoadKwh - totalGridImportKwh);
  const renewableFractionPct =
    totalLoadKwh > 0
      ? Number(Math.min(100, (renewableServedKwh / totalLoadKwh) * 100).toFixed(1))
      : 100;
  const co2SavedKg = Math.max(0, baselineGridCo2Kg - totalCo2Kg);
  const costSavedUsd = Math.max(0, baselineGridCostUsd - totalCostUsd);
  // EPA approx: ~21.7 kg CO2 absorbed per mature tree per year; scale daily savings to annual
  const treesEquivalentAnnual = Math.round((co2SavedKg * 365) / 21.7);

  return {
    hourly,
    summary: {
      totalLoadKwh: Number(totalLoadKwh.toFixed(1)),
      totalRenewableKwh: Number(totalRenewableKwh.toFixed(1)),
      renewableServedKwh: Number(renewableServedKwh.toFixed(1)),
      renewableFractionPct,
      totalGridImportKwh: Number(totalGridImportKwh.toFixed(1)),
      peakGridImportKw: Number(peakGridImportKw.toFixed(1)),
      totalCurtailedKwh: Number(totalCurtailedKwh.toFixed(1)),
      totalCo2Kg: Number(totalCo2Kg.toFixed(1)),
      baselineGridCo2Kg: Number(baselineGridCo2Kg.toFixed(1)),
      co2SavedKg: Number(co2SavedKg.toFixed(1)),
      treesEquivalentAnnual,
      totalCostUsd: Number(totalCostUsd.toFixed(2)),
      baselineGridCostUsd: Number(baselineGridCostUsd.toFixed(2)),
      costSavedUsd: Number(costSavedUsd.toFixed(2)),
      autonomyHours
    }
  };
}

function buildRecommendation(
  config: MicrogridConfig,
  base: SimulationSummary
): UpgradeRecommendation {
  const candidates: Array<{
    title: string;
    detail: string;
    nextCfg: MicrogridConfig;
  }> = [
    {
      title: "Expand Battery Storage (+80 kWh)",
      detail: "Absorbs midday surplus & shaves high-carbon evening peaker hours.",
      nextCfg: { ...config, batteryCapacityKwh: config.batteryCapacityKwh + 80 }
    },
    {
      title: "Add Solar PV Array (+40 kW)",
      detail: "Boosts clean daytime generation and low-carbon battery charging.",
      nextCfg: { ...config, solarCapacityKw: config.solarCapacityKw + 40 }
    },
    {
      title: "Add Wind Capacity (+30 kW)",
      detail: "Supplies clean evening & overnight power when solar drops to zero.",
      nextCfg: { ...config, windCapacityKw: config.windCapacityKw + 30 }
    }
  ];

  let best: UpgradeRecommendation = {
    title: candidates[0].title,
    detail: candidates[0].detail,
    extraCo2SavedKg: 0,
    extraCostSavedUsd: 0
  };

  for (const cand of candidates) {
    const res = runSingleStrategy(cand.nextCfg, config.strategy);
    const extraCo2 = Number((res.summary.co2SavedKg - base.co2SavedKg).toFixed(1));
    const extraCost = Number((res.summary.costSavedUsd - base.costSavedUsd).toFixed(2));
    if (extraCo2 > best.extraCo2SavedKg) {
      best = {
        title: cand.title,
        detail: cand.detail,
        extraCo2SavedKg: extraCo2,
        extraCostSavedUsd: extraCost
      };
    }
  }

  if (best.extraCo2SavedKg <= 0.1 && best.extraCostSavedUsd <= 0.05) {
    return {
      title: "Near-Optimal Microgrid Sizing",
      detail: "Current solar, wind, and battery capacities already serve clean demand efficiently.",
      extraCo2SavedKg: 0,
      extraCostSavedUsd: 0
    };
  }

  return best;
}

export function simulateMicrogrid(config: MicrogridConfig): SimulationResult {
  const active = runSingleStrategy(config, config.strategy);
  const naive = runSingleStrategy(config, "naive");
  const recommendation = buildRecommendation(config, active.summary);

  return {
    config,
    hourly: active.hourly,
    summary: active.summary,
    naiveComparison: naive.summary,
    recommendation
  };
}

export function formatSimulationCsv(result: SimulationResult): string {
  const header = [
    "Hour",
    "Solar_kW",
    "Wind_kW",
    "Load_kW",
    "BatteryCharge_kW",
    "BatteryDischarge_kW",
    "GridImport_kW",
    "Curtailed_kW",
    "SoC_pct",
    "GridCarbon_gCO2_kWh",
    "Tariff_USD_kWh",
    "CO2_kg",
    "Cost_USD"
  ].join(",");

  const rows = result.hourly.map((h) =>
    [
      h.label,
      h.solarKw,
      h.windKw,
      h.loadKw,
      h.batteryChargeKw,
      h.batteryDischargeKw,
      h.gridImportKw,
      h.curtailedKw,
      h.socPct,
      h.gridCarbonGPerKwh,
      h.tariffUsdPerKwh,
      h.hourlyCo2Kg,
      h.hourlyCostUsd
    ].join(",")
  );

  return [header, ...rows].join("\n");
}
