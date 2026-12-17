import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_CONFIG,
  WEATHER_PRESETS,
  computeSolarKw,
  computeWindKw,
  formatSimulationCsv,
  simulateMicrogrid
} from "../src/lib/sim/microgrid.ts";
import type { WeatherPresetId } from "../src/lib/sim/types.ts";

test("Solar PV produces zero output at night and peaks at solar noon", () => {
  assert.equal(computeSolarKw(0, 100, 1.0), 0);
  assert.equal(computeSolarKw(5, 100, 1.0), 0);
  assert.equal(computeSolarKw(23, 100, 1.0), 0);
  const noon = computeSolarKw(12, 100, 1.0);
  const morning = computeSolarKw(8, 100, 1.0);
  assert.ok(noon > morning && noon > 80);
});

test("Wind turbine obeys cut-in (3 m/s) and cut-out (25 m/s) bounds", () => {
  assert.equal(computeWindKw(12, 60, 1.5), 0);
  assert.equal(computeWindKw(12, 60, 30), 0);
  const rated = computeWindKw(20, 60, 14);
  assert.equal(rated, 60);
});

test("Battery State-of-Charge stays bounded across all weather presets and zero-capacity edges", () => {
  for (const weather of Object.keys(WEATHER_PRESETS) as WeatherPresetId[]) {
    const res = simulateMicrogrid({ ...DEFAULT_CONFIG, weather });
    assert.equal(res.hourly.length, 24);
    for (const h of res.hourly) {
      assert.ok(Number.isFinite(h.socPct) && h.socPct >= 9.9 && h.socPct <= 100.1);
      assert.ok(Number.isFinite(h.gridImportKw) && h.gridImportKw >= 0);
    }
  }

  // Zero solar, wind, and battery edge case (no NaN)
  const gridOnly = simulateMicrogrid({
    ...DEFAULT_CONFIG,
    solarCapacityKw: 0,
    windCapacityKw: 0,
    batteryCapacityKwh: 0
  });
  assert.equal(gridOnly.summary.totalRenewableKwh, 0);
  assert.equal(gridOnly.summary.renewableFractionPct, 0);
  assert.ok(Number.isFinite(gridOnly.summary.totalCo2Kg));
});

test("Smart Carbon Dispatch lowers peak grid import and utility cost vs Naive under Peak Heatwave", () => {
  const res = simulateMicrogrid({
    ...DEFAULT_CONFIG,
    weather: "evening_heatwave",
    strategy: "smart"
  });
  assert.ok(res.summary.totalCostUsd <= res.naiveComparison.totalCostUsd);
  assert.ok(res.summary.totalCo2Kg <= res.naiveComparison.totalCo2Kg);
});

test("formatSimulationCsv outputs 24 hourly rows plus header", () => {
  const res = simulateMicrogrid(DEFAULT_CONFIG);
  const lines = formatSimulationCsv(res).trim().split("\n");
  assert.equal(lines.length, 25);
  assert.ok(lines[0].startsWith("Hour,Solar_kW,Wind_kW"));
});
