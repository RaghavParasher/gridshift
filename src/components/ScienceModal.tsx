"use client";

import React from "react";
import { BookOpen, X } from "lucide-react";

interface ScienceModalProps {
  open: boolean;
  onClose: () => void;
}

export function ScienceModal({ open, onClose }: ScienceModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-700/80 bg-[#0c1220] p-6 shadow-2xl space-y-4 text-xs text-slate-300 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-white">
              STEM Physical Models &amp; Optimization Equations
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 leading-relaxed">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
            <div className="font-semibold text-amber-300">
              1. Solar PV Irradiance &amp; Cloud Attenuation
            </div>
            <p className="mt-1 text-slate-400">
              Daylight PV generation follows a raised-sine solar altitude curve between 06:00 and
              18:00 scaled by installed nameplate capacity and weather cloud transmittance:
            </p>
            <pre className="mt-2 rounded bg-[#070b12] p-2 font-mono text-[11px] text-amber-200">
{`P_solar(h) = C_pv * sin(pi * (h - 5.5) / 13)^1.35 * f_cloud`}
            </pre>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
            <div className="font-semibold text-cyan-300">
              2. Cubic Wind Turbine Power Curve
            </div>
            <p className="mt-1 text-slate-400">
              Wind power scales with the cube of wind velocity between cut-in (3 m/s) and rated
              speed (12 m/s), clamping at rated capacity up to cut-out (25 m/s):
            </p>
            <pre className="mt-2 rounded bg-[#070b12] p-2 font-mono text-[11px] text-cyan-200">
{`P_wind(v) = C_wind * clamp((v^3 - 3^3) / (12^3 - 3^3), 0, 1)`}
            </pre>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
            <div className="font-semibold text-emerald-300">
              3. Battery Round-Trip Efficiency &amp; Smart Carbon Dispatch
            </div>
            <p className="mt-1 text-slate-400">
              Battery State-of-Charge enforces a 10% minimum reserve floor, 0.5C inverter power
              limits, and 90% round-trip efficiency (η = √0.90 per charge/discharge pass). Unlike{" "}
              <em>Naive Self-Consumption</em>, <strong>Smart Carbon-Aware Dispatch</strong> reserves
              stored energy above 55% SoC during midday so it can shave high-carbon evening fossil
              peakers (17:00–21:00, up to 665 gCO₂/kWh).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
