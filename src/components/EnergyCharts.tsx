"use client";

import React from "react";
import type { HourlyStep, SimulationSummary } from "@/lib/sim/types";

interface EnergyChartsProps {
  hourly: HourlyStep[];
  selectedHour: number;
  onSelectHour: (hour: number) => void;
  summary: SimulationSummary;
  naiveSummary: SimulationSummary;
  strategy: "smart" | "naive";
}

export function EnergyCharts({
  hourly,
  selectedHour,
  onSelectHour,
  summary,
  naiveSummary,
  strategy
}: EnergyChartsProps) {
  const maxKw = Math.max(
    60,
    ...hourly.map((h) => Math.max(h.loadKw, h.renewableKw, h.gridImportKw))
  );

  const co2Diff = Number((naiveSummary.totalCo2Kg - summary.totalCo2Kg).toFixed(1));
  const costDiff = Number((naiveSummary.totalCostUsd - summary.totalCostUsd).toFixed(2));
  const peakDiff = Number(
    (naiveSummary.peakGridImportKw - summary.peakGridImportKw).toFixed(1)
  );

  return (
    <div className="space-y-4">
      {/* 24-Hour Generation, Load & Battery SoC Chart */}
      <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-white">
              24-Hour Dispatch Profile (Click any hour to inspect)
            </h3>
            <p className="text-[11px] text-slate-400">
              Solar + Wind generation vs. Campus Load &amp; Grid Import with Battery SoC %
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" /> Solar
            </span>
            <span className="inline-flex items-center gap-1.5 text-cyan-300">
              <span className="h-2.5 w-2.5 rounded-sm bg-cyan-400" /> Wind
            </span>
            <span className="inline-flex items-center gap-1.5 text-rose-300">
              <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" /> Grid Import
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="h-0.5 w-3 bg-emerald-400" /> Load (kW)
            </span>
            <span className="inline-flex items-center gap-1.5 text-sky-300">
              <span className="h-0.5 w-3 border-t-2 border-dashed border-sky-400" /> SoC %
            </span>
          </div>
        </div>

        <div className="mt-4">
          <div
            className="grid gap-1 items-end h-44 pt-3 border-b border-slate-800 pb-1"
            style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}
          >
            {hourly.map((h) => {
              const solarPct = Math.round((h.solarKw / maxKw) * 100);
              const windPct = Math.round((h.windKw / maxKw) * 100);
              const gridPct = Math.round((h.gridImportKw / maxKw) * 100);
              const loadPct = Math.min(100, Math.round((h.loadKw / maxKw) * 100));
              const isSelected = h.hour === selectedHour;

              return (
                <button
                  key={h.hour}
                  type="button"
                  onClick={() => onSelectHour(h.hour)}
                  title={`${h.label} | Load: ${h.loadKw}kW | Solar: ${h.solarKw}kW | Wind: ${h.windKw}kW | Grid: ${h.gridImportKw}kW | SoC: ${h.socPct}%`}
                  className={`relative flex flex-col justify-end h-full rounded-t transition ${
                    isSelected ? "bg-slate-800/70 ring-1 ring-emerald-400/70" : "hover:bg-slate-800/35"
                  }`}
                >
                  {/* Stacked bars */}
                  <div className="w-full flex flex-col-reverse items-center px-[1px]">
                    {h.solarKw > 0 && (
                      <div
                        style={{ height: `${Math.max(2, Math.round(solarPct * 1.35))}px` }}
                        className="w-full bg-amber-400/85 rounded-b-[1px]"
                      />
                    )}
                    {h.windKw > 0 && (
                      <div
                        style={{ height: `${Math.max(2, Math.round(windPct * 1.35))}px` }}
                        className="w-full bg-cyan-400/85"
                      />
                    )}
                    {h.gridImportKw > 0 && (
                      <div
                        style={{ height: `${Math.max(2, Math.round(gridPct * 1.35))}px` }}
                        className="w-full bg-rose-500/80 rounded-t-[1px]"
                      />
                    )}
                  </div>

                  {/* Load dot marker */}
                  <span
                    style={{ bottom: `${loadPct}%` }}
                    className="pointer-events-none absolute left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-emerald-300 shadow"
                  />

                  {/* SoC dot marker */}
                  <span
                    style={{ bottom: `${Math.min(98, Math.round(h.socPct))}%` }}
                    className="pointer-events-none absolute left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full border border-sky-300 bg-[#070b12]"
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-500">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>23:00</span>
          </div>
        </div>
      </div>

      {/* Smart vs. Naive Benchmark Card */}
      <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Dispatch Strategy Comparison ({strategy === "smart" ? "Smart Active" : "Naive Active"})
            </h3>
            <p className="text-[11px] text-slate-400">
              How Smart Carbon-Aware Peak Shaving compares against Naive Self-Consumption
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <div className="text-[11px] text-slate-400">CO₂ Abatement Delta</div>
            <div
              className={`mt-1 font-mono text-base font-bold ${
                co2Diff >= 0 ? "text-emerald-400" : "text-amber-300"
              }`}
            >
              {co2Diff >= 0 ? `-${co2Diff}` : `+${Math.abs(co2Diff)}`} kg CO₂/day
            </div>
            <div className="mt-0.5 text-[10px] text-slate-500">
              vs. Naive ({naiveSummary.totalCo2Kg} kg)
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <div className="text-[11px] text-slate-400">Utility Bill Delta</div>
            <div
              className={`mt-1 font-mono text-base font-bold ${
                costDiff >= 0 ? "text-emerald-400" : "text-amber-300"
              }`}
            >
              {costDiff >= 0 ? `-$${costDiff.toFixed(2)}` : `+$${Math.abs(costDiff).toFixed(2)}`}/day
            </div>
            <div className="mt-0.5 text-[10px] text-slate-500">
              vs. Naive (${naiveSummary.totalCostUsd.toFixed(2)})
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <div className="text-[11px] text-slate-400">Peak Grid Shaving</div>
            <div
              className={`mt-1 font-mono text-base font-bold ${
                peakDiff >= 0 ? "text-cyan-300" : "text-amber-300"
              }`}
            >
              {peakDiff >= 0 ? `-${peakDiff}` : `+${Math.abs(peakDiff)}`} kW peak
            </div>
            <div className="mt-0.5 text-[10px] text-slate-500">
              Naive peak: {naiveSummary.peakGridImportKw} kW
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
