"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BatteryCharging,
  BookOpen,
  CloudRain,
  Download,
  Leaf,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Trees,
  Wind,
  Zap
} from "lucide-react";
import { EnergyCharts } from "@/components/EnergyCharts";
import { MicrogridDiagram } from "@/components/MicrogridDiagram";
import { ScienceModal } from "@/components/ScienceModal";
import {
  DEFAULT_CONFIG,
  WEATHER_PRESETS,
  formatSimulationCsv,
  simulateMicrogrid
} from "@/lib/sim/microgrid";
import type { MicrogridConfig, WeatherPresetId } from "@/lib/sim/types";

export function GridShiftApp() {
  const [config, setConfig] = useState<MicrogridConfig>(DEFAULT_CONFIG);
  const [selectedHour, setSelectedHour] = useState<number>(18); // Default evening peak 18:00
  const [playing, setPlaying] = useState<boolean>(false);
  const [scienceOpen, setScienceOpen] = useState<boolean>(false);

  const result = useMemo(() => simulateMicrogrid(config), [config]);
  const activeStep = result.hourly[selectedHour] ?? result.hourly[0];

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setSelectedHour((h) => (h + 1) % 24);
    }, 650);
    return () => clearInterval(id);
  }, [playing]);

  function exportCsv() {
    const csv = formatSimulationCsv(result);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gridshift-${config.weather}-${config.strategy}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function applyRecommendedUpgrade() {
    const title = result.recommendation.title;
    if (title.includes("Battery")) {
      setConfig((c) => ({ ...c, batteryCapacityKwh: Math.min(600, c.batteryCapacityKwh + 80) }));
    } else if (title.includes("Solar")) {
      setConfig((c) => ({ ...c, solarCapacityKw: Math.min(300, c.solarCapacityKw + 40) }));
    } else {
      setConfig((c) => ({ ...c, windCapacityKw: Math.min(200, c.windCapacityKw + 30) }));
    }
  }

  return (
    <div className="min-h-screen bg-[#070b12] text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0b111d]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-400 text-slate-950 font-bold shadow-lg shadow-emerald-500/20">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-white">GridShift</span>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                  Clean-Energy Microgrid Lab
                </span>
              </div>
              <p className="text-xs text-slate-400">
                24h Solar, Wind &amp; Battery Physics Simulator with Carbon-Aware Peak Shaving
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setScienceOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-medium text-slate-200 hover:border-slate-600"
            >
              <BookOpen className="h-3.5 w-3.5 text-emerald-400" />
              STEM Equations
            </button>

            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-medium text-slate-200 hover:border-slate-600"
            >
              <Download className="h-3.5 w-3.5 text-cyan-400" />
              Export 24h CSV
            </button>

            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setConfig(DEFAULT_CONFIG);
                setSelectedHour(18);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-slate-400 hover:text-white"
              title="Reset scenario"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-4 py-5 lg:grid-cols-12">
        {/* Left Control Workbench */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Weather Presets */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold uppercase tracking-wider text-slate-400">
                Weather Scenario
              </span>
              <CloudRain className="h-4 w-4 text-cyan-400" />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(WEATHER_PRESETS) as WeatherPresetId[]).map((id) => {
                const preset = WEATHER_PRESETS[id];
                const active = config.weather === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, weather: id }))}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      active
                        ? "border-emerald-500/60 bg-emerald-500/10 text-white"
                        : "border-slate-800 bg-slate-900/50 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <div className="text-xs font-semibold">{preset.name}</div>
                    <div className="mt-0.5 text-[10px] text-slate-400">
                      Sun {Math.round(preset.cloudFactor * 100)}% · Wind {preset.avgWindMs}m/s
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hardware & Demand Sliders */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-4 space-y-3.5 text-xs">
            <div className="font-semibold uppercase tracking-wider text-slate-400">
              Microgrid Sizing &amp; Load
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="inline-flex items-center gap-1.5 text-amber-300 font-medium">
                  <Sun className="h-3.5 w-3.5" /> Solar PV Capacity
                </span>
                <span className="font-mono font-semibold text-white">
                  {config.solarCapacityKw} kW
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={300}
                step={10}
                value={config.solarCapacityKw}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, solarCapacityKw: Number(e.target.value) }))
                }
                className="w-full accent-amber-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="inline-flex items-center gap-1.5 text-cyan-300 font-medium">
                  <Wind className="h-3.5 w-3.5" /> Wind Turbine Capacity
                </span>
                <span className="font-mono font-semibold text-white">
                  {config.windCapacityKw} kW
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={200}
                step={5}
                value={config.windCapacityKw}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, windCapacityKw: Number(e.target.value) }))
                }
                className="w-full accent-cyan-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
                  <BatteryCharging className="h-3.5 w-3.5" /> Battery Storage (BESS)
                </span>
                <span className="font-mono font-semibold text-white">
                  {config.batteryCapacityKwh} kWh
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={600}
                step={20}
                value={config.batteryCapacityKwh}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, batteryCapacityKwh: Number(e.target.value) }))
                }
                className="w-full accent-emerald-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300 font-medium">Initial Battery SoC</span>
                <span className="font-mono font-semibold text-white">
                  {config.initialSocPct}%
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                step={5}
                value={config.initialSocPct}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, initialSocPct: Number(e.target.value) }))
                }
                className="w-full accent-sky-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300 font-medium">EV Fleet Chargers</span>
                <span className="font-mono font-semibold text-white">
                  {config.evChargersCount} chargers
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                step={1}
                value={config.evChargersCount}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, evChargersCount: Number(e.target.value) }))
                }
                className="w-full accent-indigo-400"
              />
            </label>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-300 font-medium">Campus Base Load Scale</span>
                <span className="font-mono font-semibold text-white">
                  {config.loadScalePct}%
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={180}
                step={10}
                value={config.loadScalePct}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, loadScalePct: Number(e.target.value) }))
                }
                className="w-full accent-slate-300"
              />
            </label>
          </div>

          {/* Dispatch Algorithm Toggle */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-4 space-y-3 text-xs">
            <div className="font-semibold uppercase tracking-wider text-slate-400">
              Dispatch Controller
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfig((c) => ({ ...c, strategy: "smart" }))}
                className={`rounded-xl border px-3 py-2 text-left transition ${
                  config.strategy === "smart"
                    ? "border-emerald-500/60 bg-emerald-500/15 text-emerald-200"
                    : "border-slate-800 bg-slate-900/50 text-slate-400"
                }`}
              >
                <div className="font-semibold">Smart Carbon</div>
                <div className="text-[10px] opacity-80">Peak-shaves 17–21h</div>
              </button>
              <button
                type="button"
                onClick={() => setConfig((c) => ({ ...c, strategy: "naive" }))}
                className={`rounded-xl border px-3 py-2 text-left transition ${
                  config.strategy === "naive"
                    ? "border-amber-500/60 bg-amber-500/15 text-amber-200"
                    : "border-slate-800 bg-slate-900/50 text-slate-400"
                }`}
              >
                <div className="font-semibold">Naive Greedy</div>
                <div className="text-[10px] opacity-80">Drains immediately</div>
              </button>
            </div>

            <label className="flex items-center justify-between gap-2 pt-1 text-slate-300 cursor-pointer">
              <span>Allow clean off-peak grid pre-charge</span>
              <input
                type="checkbox"
                checked={config.allowGridPrecharge}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, allowGridPrecharge: e.target.checked }))
                }
                className="h-4 w-4 accent-emerald-400"
              />
            </label>
          </div>

          {/* Automated Upgrade Advisor */}
          <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-xs space-y-2">
            <div className="flex items-center gap-2 font-semibold text-emerald-300">
              <Sparkles className="h-4 w-4" />
              Sensitivity Optimization Advisor
            </div>
            <div className="font-semibold text-white">{result.recommendation.title}</div>
            <p className="text-[11px] text-emerald-100/80">{result.recommendation.detail}</p>
            <div className="flex items-center justify-between pt-1">
              <span className="font-mono text-[11px] text-emerald-300">
                +{result.recommendation.extraCo2SavedKg} kg CO₂ · +$
                {result.recommendation.extraCostSavedUsd.toFixed(2)}/day
              </span>
              <button
                type="button"
                onClick={applyRecommendedUpgrade}
                className="rounded-lg bg-emerald-500 px-3 py-1 font-semibold text-slate-950 hover:bg-emerald-400"
              >
                Apply Upgrade
              </button>
            </div>
          </div>
        </aside>

        {/* Right Telemetry, Live Diagram & Charts */}
        <section className="lg:col-span-8 space-y-4">
          {/* 4 Impact KPI Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Clean Energy Fraction</span>
                <Leaf className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-400">
                {result.summary.renewableFractionPct}%
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                {result.summary.autonomyHours}/24 hours zero grid import
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Daily CO₂ Abated</span>
                <Trees className="h-4 w-4 text-emerald-300" />
              </div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-white">
                {result.summary.co2SavedKg} kg
              </div>
              <div className="mt-1 text-[11px] text-emerald-300">
                ≈ {result.summary.treesEquivalentAnnual.toLocaleString()} trees/yr impact
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-4">
              <div className="text-xs text-slate-400">Daily Tariff Savings</div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-cyan-300">
                ${result.summary.costSavedUsd.toFixed(2)}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                Grid bill: ${result.summary.totalCostUsd.toFixed(2)} (vs $
                {result.summary.baselineGridCostUsd.toFixed(2)})
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-4">
              <div className="text-xs text-slate-400">Peak Grid Import</div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-rose-300">
                {result.summary.peakGridImportKw} kW
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                Curtailed: {result.summary.totalCurtailedKwh} kWh
              </div>
            </div>
          </div>

          {/* 24-Hour Time Scrubber & Play/Pause */}
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-[#0c1220] px-4 py-3 text-xs">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 py-1.5 font-semibold text-slate-950 hover:bg-emerald-400"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
              {playing ? "Pause 24h" : "Play 24h Cycle"}
            </button>

            <div className="flex flex-1 items-center gap-3 min-w-[200px]">
              <span className="font-mono font-bold text-emerald-300">{activeStep.label}</span>
              <input
                type="range"
                min={0}
                max={23}
                value={selectedHour}
                onChange={(e) => {
                  setPlaying(false);
                  setSelectedHour(Number(e.target.value));
                }}
                className="flex-1 accent-emerald-400"
              />
            </div>

            <span className="font-mono text-[11px] text-slate-400">
              SoC: <strong className="text-sky-300">{activeStep.socPct}%</strong>
            </span>
          </div>

          {/* Live Animated Microgrid Schematic */}
          <MicrogridDiagram
            step={activeStep}
            batteryCapacityKwh={config.batteryCapacityKwh}
          />

          {/* 24h Stacked Profile + Naive Comparison */}
          <EnergyCharts
            hourly={result.hourly}
            selectedHour={selectedHour}
            onSelectHour={(h) => {
              setPlaying(false);
              setSelectedHour(h);
            }}
            summary={result.summary}
            naiveSummary={result.naiveComparison}
            strategy={config.strategy}
          />
        </section>
      </main>

      <ScienceModal open={scienceOpen} onClose={() => setScienceOpen(false)} />
    </div>
  );
}
