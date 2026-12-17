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
  const socFillWidth = Math.max(0, Math.min(144, Math.round((step.socPct / 100) * 144)));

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

      {/* Responsive Schematic with Edge-Aligned SVG Flow Lines */}
      <div className="relative rounded-xl border border-slate-800/80 bg-[#070b12] p-4 overflow-hidden">
        <svg
          viewBox="0 0 640 246"
          className="w-full h-56 sm:h-64"
          aria-label="Microgrid live power flow diagram"
        >
          {/* Connection Lines (drawn first, exact edge-to-edge coordinates) */}
          {/* Solar (right edge 152,55) -> Hub (288,110) */}
          <line
            x1="152"
            y1="55"
            x2="288"
            y2="110"
            stroke={solarActive ? "#f59e0b" : "#1e293b"}
            strokeWidth={solarActive ? 3.5 : 2}
            className={solarActive ? "animate-power-flow" : ""}
          />
          {/* Wind (right edge 152,183) -> Hub (288,128) */}
          <line
            x1="152"
            y1="183"
            x2="288"
            y2="128"
            stroke={windActive ? "#06b6d4" : "#1e293b"}
            strokeWidth={windActive ? 3.5 : 2}
            className={windActive ? "animate-power-flow" : ""}
          />
          {/* Hub bottom (320,152) <-> Battery top (320,178) */}
          <line
            x1="320"
            y1="152"
            x2="320"
            y2="178"
            stroke={charging ? "#10b981" : discharging ? "#38bdf8" : "#1e293b"}
            strokeWidth={charging || discharging ? 3.5 : 2}
            className={charging || discharging ? "animate-power-flow" : ""}
          />
          {/* Hub right (352,110) -> Campus Load left (456,66) */}
          <line
            x1="352"
            y1="110"
            x2="456"
            y2="66"
            stroke="#10b981"
            strokeWidth={3.5}
            className="animate-power-flow"
          />
          {/* Utility Grid top (540,168) -> Campus Load bottom (540,100) */}
          <line
            x1="540"
            y1="168"
            x2="540"
            y2="100"
            stroke={importing ? "#f43f5e" : "#1e293b"}
            strokeWidth={importing ? 3.5 : 2}
            className={importing ? "animate-power-flow" : ""}
          />

          {/* Center Clean Microgrid Bus */}
          <circle
            cx="320"
            cy="118"
            r="34"
            fill="#0f172a"
            stroke="#10b981"
            strokeWidth="2.5"
          />
          <text
            x="320"
            y="114"
            textAnchor="middle"
            className="fill-emerald-300 text-[10px] font-mono font-bold"
          >
            AC/DC BUS
          </text>
          <text
            x="320"
            y="129"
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

          {/* Battery Node with Live SoC Bar */}
          <rect
            x="236"
            y="178"
            width="168"
            height="62"
            rx="12"
            fill="#0f172a"
            stroke={charging ? "#10b981" : discharging ? "#38bdf8" : "#334155"}
            strokeWidth="1.5"
          />
          <text x="320" y="197" textAnchor="middle" className="fill-slate-300 text-[10px] font-semibold">
            BESS ({batteryCapacityKwh} kWh) · {step.socPct}% SoC
          </text>
          <rect x="248" y="204" width="144" height="6" rx="3" fill="#1e293b" />
          <rect
            x="248"
            y="204"
            width={socFillWidth}
            height="6"
            rx="3"
            fill={charging ? "#10b981" : discharging ? "#38bdf8" : "#64748b"}
          />
          <text
            x="320"
            y="228"
            textAnchor="middle"
            className={`text-[11px] font-mono font-bold ${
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
            y="32"
            width="168"
            height="68"
            rx="12"
            fill="#0f172a"
            stroke="#10b981"
            strokeWidth="1.5"
          />
          <text x="540" y="56" textAnchor="middle" className="fill-emerald-300 text-[11px] font-semibold">
            CAMPUS + EV LOAD
          </text>
          <text x="540" y="79" textAnchor="middle" className="fill-white text-[14px] font-mono font-bold">
            {step.loadKw} kW
          </text>

          {/* Utility Grid Node */}
          <rect
            x="456"
            y="168"
            width="168"
            height="62"
            rx="12"
            fill="#0f172a"
            stroke={importing ? "#f43f5e" : "#334155"}
            strokeWidth="1.5"
          />
          <text
            x="540"
            y="191"
            textAnchor="middle"
            className={`text-[11px] font-semibold ${
              importing ? "fill-rose-300" : "fill-slate-400"
            }`}
          >
            UTILITY GRID
          </text>
          <text
            x="540"
            y="213"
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
