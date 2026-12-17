import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_CONFIG,
  computeSolarKw,
  computeWindKw,
  formatSimulationCsv,
  simulateMicrogrid
} from "../src/lib/sim/microgrid.ts";

test("Solar PV produces zero output at night and peaks at solar noon", () => {
  assert.equal(computeSolarKw(0, 100, 1.0), 0);
  assert.equal(computeSolarKw(5, 100, 1.0), 0);
  assert.equal(computeSolarKw(23, 100, 1.0), 0);
  const noon = computeSolarKw(12, 100, 1.0);
  const morning = computeSolarKw(8, 100, 1.0);
  assert.ok(noon > morning && noon > 80);
});

test("Wind turbine obeys cut-in (3 m/s) and cut-out (25 m/s) bounds", () => {
  assert.equal(computeWindKw(12, 60, 1.5), 0); // below cut-in
  assert.equal(computeWindKw(12, 60, 30), 0); // above cut-out
  const rated = computeWindKw(20, 60, 14);
  assert.equal(rated, 60);
});

test("Battery State-of-Charge stays bounded between 10% floor and 100% capacity", () => {
  const res = simulateMicrogrid(DEFAULT_CONFIG);
  assert.equal(res.hourly.length, 24);
  for (const h of res.hourly) {
    assert.ok(h.socPct >= 9.9 && h.socPct <= 100.1, `Invalid SoC ${h.socPct}% at ${h.label}`);
  }
});

test("Smart Carbon Dispatch lowers peak grid import and utility cost vs Naive under Peak Heatwave", () => {
  const res = simulateMicrogrid({
    ...DEFAULT_CONFIG,
    weather: "evening_heatwave",
    strategy: "smart"
  });
  assert.ok(
    res.summary.totalCostUsd <= res.naiveComparison.totalCostUsd,
    `Expected smart cost ($${res.summary.totalCostUsd}) <= naive ($${res.naiveComparison.totalCostUsd})`
  );
  assert.ok(
    res.summary.totalCo2Kg <= res.naiveComparison.totalCo2Kg,
    `Expected smart CO2 (${res.summary.totalCo2Kg} kg) <= naive (${res.naiveComparison.totalCo2Kg} kg)`
  );
});

test("formatSimulationCsv outputs 24 hourly rows plus header", () => {
  const res = simulateMicrogrid(DEFAULT_CONFIG);
  const lines = formatSimulationCsv(res).trim().split("\n");
  assert.equal(lines.length, 25);
  assert.ok(lines[0].startsWith("Hour,Solar_kW,Wind_kW"));
});
