"use client";

import React from "react";
import { BatteryCharging, Building2, Sun, UtilityPole, Wind } from "lucide-react";
import type { HourlyStep } from "@/lib/sim/types";

interface MicrogridDiagramProps {
  step: HourlyStep;
  batteryCapacityKwh: number;
}

export function MicrogridDiagram({
  step,
  batteryCapacityKwh
}: MicrogridDiagramProps) {
  const solarActive = step.solarKw > 0.5;
  const windActive = step.windKw > 0.5;
  const charging = step.batteryChargeKw > 0.5;
  const discharging = step.batteryDischargeKw > 0.5;
  const importing = step.gridImportKw > 0.5;

  return (
    <div className="rounded-2xl border border-slate-800 bg-[#0c1220] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div>
          <h3 className="text-sm font-semibold text-white">
            Live Power-Flow Schematic ({step.label})
          </h3>
          <p className="text-[11px] text-slate-400">
            Grid Carbon: <strong className="text-slate-200">{step.gridCarbonGPerKwh} gCO₂/kWh</strong> ·
            Tariff: <strong className="text-slate-200">${step.tariffUsdPerKwh.toFixed(2)}/kWh</strong>
          </p>
        </div>
        {step.curtailedKw > 0.2 && (
          <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] text-amber-300">
            Curtailed Surplus: {step.curtailedKw} kW
          </span>
        )}
      </div>

      {/* Responsive Schematic with SVG Flow Lines */}
      <div className="relative rounded-xl border border-slate-800/80 bg-[#070b12] p-4 overflow-hidden">
        <svg
          viewBox="0 0 640 240"
          className="w-full h-52 sm:h-60"
          aria-label="Microgrid live power flow diagram"
        >
          {/* Connection Lines */}
          {/* Solar -> Hub (320,120) */}
          <line
            x1="120"
            y1="56"
            x2="280"
            y2="120"
            stroke={solarActive ? "#f59e0b" : "#1e293b"}
            strokeWidth={solarActive ? 3.5 : 2}
            className={solarActive ? "animate-power-flow" : ""}
          />
          {/* Wind -> Hub */}
          <line
            x1="120"
            y1="184"
            x2="280"
            y2="120"
            stroke={windActive ? "#06b6d4" : "#1e293b"}
            strokeWidth={windActive ? 3.5 : 2}
            className={windActive ? "animate-power-flow" : ""}
          />
          {/* Hub <-> Battery */}
          <line
            x1="320"
            y1="120"
            x2="320"
            y2="188"
            stroke={charging ? "#10b981" : discharging ? "#38bdf8" : "#1e293b"}
            strokeWidth={charging || discharging ? 3.5 : 2}
            className={charging || discharging ? "animate-power-flow" : ""}
          />
          {/* Hub -> Load */}
          <line
            x1="360"
            y1="120"
            x2="510"
            y2="72"
            stroke="#10b981"
            strokeWidth={3.5}
            className="animate-power-flow"
          />
          {/* Utility Grid -> Load */}
          <line
            x1="520"
            y1="176"
            x2="520"
            y2="108"
            stroke={importing ? "#f43f5e" : "#1e293b"}
            strokeWidth={importing ? 3.5 : 2}
            className={importing ? "animate-power-flow" : ""}
          />

          {/* Center Clean Microgrid Bus */}
          <circle
            cx="320"
            cy="120"
            r="34"
            fill="#0f172a"
            stroke="#10b981"
            strokeWidth="2.5"
          />
          <text
            x="320"
            y="116"
            textAnchor="middle"
            className="fill-emerald-300 text-[10px] font-mono font-bold"
          >
            AC/DC BUS
          </text>
          <text
            x="320"
            y="131"
            textAnchor="middle"
            className="fill-white text-[11px] font-mono font-bold"
          >
            {step.renewableKw} kW
          </text>

          {/* Solar Node */}
          <rect
            x="16"
            y="24"
            width="136"
            height="62"
            rx="12"
            fill="#0f172a"
            stroke={solarActive ? "#f59e0b" : "#334155"}
            strokeWidth="1.5"
          />
          <text x="84" y="47" textAnchor="middle" className="fill-amber-300 text-[11px] font-semibold">
            SOLAR PV
          </text>
          <text x="84" y="69" textAnchor="middle" className="fill-white text-[13px] font-mono font-bold">
            {step.solarKw} kW
          </text>

          {/* Wind Node */}
          <rect
            x="16"
            y="152"
            width="136"
            height="62"
            rx="12"
            fill="#0f172a"
            stroke={windActive ? "#06b6d4" : "#334155"}
            strokeWidth="1.5"
          />
          <text x="84" y="175" textAnchor="middle" className="fill-cyan-300 text-[11px] font-semibold">
            WIND TURBINE
          </text>
          <text x="84" y="197" textAnchor="middle" className="fill-white text-[13px] font-mono font-bold">
            {step.windKw} kW
          </text>

          {/* Battery Node */}
          <rect
            x="236"
            y="178"
            width="168"
            height="54"
            rx="12"
            fill="#0f172a"
            stroke={charging ? "#10b981" : discharging ? "#38bdf8" : "#334155"}
            strokeWidth="1.5"
          />
          <text x="320" y="198" textAnchor="middle" className="fill-slate-300 text-[10px] font-semibold">
            BESS ({batteryCapacityKwh} kWh) · {step.socPct}% SoC
          </text>
          <text
            x="320"
            y="218"
            textAnchor="middle"
            className={`text-[12px] font-mono font-bold ${
              charging
                ? "fill-emerald-300"
                : discharging
                ? "fill-sky-300"
                : "fill-slate-400"
            }`}
          >
            {charging
              ? `+${step.batteryChargeKw} kW Charging`
              : discharging
              ? `-${step.batteryDischargeKw} kW Discharging`
              : "Idle Standby"}
          </text>

          {/* Campus Load Node */}
          <rect
            x="456"
            y="34"
            width="168"
            height="68"
            rx="12"
            fill="#0f172a"
            stroke="#10b981"
            strokeWidth="1.5"
          />
          <text x="540" y="58" textAnchor="middle" className="fill-emerald-300 text-[11px] font-semibold">
            CAMPUS + EV LOAD
          </text>
          <text x="540" y="81" textAnchor="middle" className="fill-white text-[14px] font-mono font-bold">
            {step.loadKw} kW
          </text>

          {/* Utility Grid Node */}
          <rect
            x="456"
            y="166"
            width="168"
            height="62"
            rx="12"
            fill="#0f172a"
            stroke={importing ? "#f43f5e" : "#334155"}
            strokeWidth="1.5"
          />
          <text
            x="540"
            y="189"
            textAnchor="middle"
            className={`text-[11px] font-semibold ${
              importing ? "fill-rose-300" : "fill-slate-400"
            }`}
          >
            UTILITY GRID
          </text>
          <text
            x="540"
            y="211"
            textAnchor="middle"
            className={`text-[13px] font-mono font-bold ${
              importing ? "fill-rose-200" : "fill-emerald-400"
            }`}
          >
            {importing ? `${step.gridImportKw} kW Import` : "0 kW (Autonomous)"}
          </text>
        </svg>

        {/* Legend Strip */}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Sun className="h-3.5 w-3.5 text-amber-400" /> Solar
          </span>
          <span className="inline-flex items-center gap-1">
            <Wind className="h-3.5 w-3.5 text-cyan-400" /> Wind
          </span>
          <span className="inline-flex items-center gap-1">
            <BatteryCharging className="h-3.5 w-3.5 text-emerald-400" /> Battery SoC
          </span>
          <span className="inline-flex items-center gap-1">
            <Building2 className="h-3.5 w-3.5 text-emerald-300" /> Demand
          </span>
          <span className="inline-flex items-center gap-1">
            <UtilityPole className="h-3.5 w-3.5 text-rose-400" /> Grid Import
          </span>
        </div>
      </div>
    </div>
  );
}
