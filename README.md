<div align="center">

# GridShift

**Interactive 24-Hour Clean-Energy Microgrid & Carbon-Aware Dispatch Simulator**

Built for **STEM For Tomorrow 2026** — *Track: Environmental Science & Sustainability*

[![Live Demo](https://img.shields.io/badge/Live%20Demo-gridshiftt.netlify.app-10B981?style=for-the-badge&logo=netlify&logoColor=white)](https://gridshiftt.netlify.app/)
[![GitHub Repo](https://img.shields.io/badge/GitHub-RaghavParasher%2Fgridshift-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/RaghavParasher/gridshift)
[![Next.js 15](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

[**Launch Live Simulator**](https://gridshiftt.netlify.app/) · [**2-Min Demo Script**](./DEMO_SCRIPT.md) · [**STEM Equations**](#stem-physical-models--equations) · [**Run Locally**](#quick-start)

</div>

---

## Problem & Motivation

Even when schools, campuses, and neighborhoods install rooftop solar panels and battery banks, **naive self-consumption controllers** often drain stored battery energy in the late afternoon. When evening air conditioning and EV charging surge between **17:00 and 21:00**, buildings are forced back onto the utility grid right when fossil peaker plants push carbon intensity up to **$665\text{ gCO}_2/\text{kWh}$** and peak tariffs spike.

## Proposed Solution & Impact

**GridShift** is a zero-setup, interactive STEM laboratory at **[https://gridshiftt.netlify.app/](https://gridshiftt.netlify.app/)** where students, engineers, and sustainability planners can model a 24-hour clean microgrid and quantify how **Smart Carbon-Aware Peak Shaving** reduces emissions, utility costs, and peak grid stress compared to **Naive Greedy Dispatch**.

---

## System Architecture

```mermaid
flowchart LR
  W["Weather Presets<br/>Sun · Wind · Temp"] --> M["24h Microgrid Physics Engine"]
  C["Sizing & Load Sliders<br/>PV · Wind · BESS · EVs"] --> M
  M --> D{"Dispatch Controller"}
  D -->|"Smart Carbon"| S["Reserve SoC for 17h-21h Peak<br/>Clean Off-Peak Pre-Charge"]
  D -->|"Naive Greedy"| N["Drain Immediately on Deficit"]
  S --> V["Animated SVG Power Flow<br/>24h Profile · CO2 & Cost Deltas"]
  N --> V
  S --> A["Sensitivity Upgrade Advisor & CSV Export"]
```

---

## Key Features

- **Live Animated Power-Flow Schematic:** Press **Play 24h Cycle**, drag the hour scrubber (`00:00–23:00`), or click any bar on the 24-hour chart to inspect real-time kW flows across **Solar PV**, **Wind Turbine**, **AC/DC Bus**, **BESS (with live SoC fill bar)**, **Campus + EV Load**, and **Utility Grid**.
- **Smart Carbon vs. Naive Dispatch Benchmark:** Compares daily $\text{CO}_2$ abatement ($\text{kg}$ & annual tree equivalent), utility bill savings ($\$ / \text{day}$), and peak kW shaved side-by-side.
- **4 Realistic Weather Scenarios:** Switch between **Sunny Summer**, **Peak Heatwave**, **Overcast & Gusty**, and **Coastal Night Wind**.
- **Full Hardware & Demand Controls:** Tune Solar PV (`0–300 kW`), Wind (`0–200 kW`), Battery Storage (`0–600 kWh`), Initial Battery SoC (`10–100%`), EV Fleet Chargers (`0–20`), and Campus Base Load (`50–180%`).
- **Sensitivity Optimization Advisor:** Simulates marginal expansions across battery, solar, and wind capacities and lets you apply the highest-$\text{CO}_2$-impact upgrade in one click.
- **Built-in STEM Equations Modal & 24h CSV Export:** Inspect mathematical models inside the app or export all 24 hourly telemetry columns for spreadsheet/lab analysis.

---

## STEM Physical Models & Equations

1. **Solar PV Irradiance & Cloud Attenuation** (daylight hours $h \in (5, 19)$):
   $$P_{\text{solar}}(h) = C_{\text{pv}} \cdot \sin\!\left(\frac{\pi (h - 5.5)}{13}\right)^{1.35} \cdot f_{\text{cloud}}$$

2. **Cubic Wind Turbine Power Curve** ($v_{\text{in}} = 3\,\text{m/s}$, $v_{\text{rated}} = 12\,\text{m/s}$, $v_{\text{out}} = 25\,\text{m/s}$):
   $$P_{\text{wind}}(v) = C_{\text{wind}} \cdot \operatorname{clamp}\!\left(\frac{v^3 - v_{\text{in}}^3}{v_{\text{rated}}^3 - v_{\text{in}}^3},\, 0,\, 1\right)$$

3. **Battery Energy Storage (BESS) Physics:**
   - **Depth-of-Discharge Reserve:** $E_{\min} = 0.10 \cdot C_{\text{bess}}$
   - **Inverter C-Rate Limit:** $P_{\max} = 0.50 \cdot C_{\text{bess}}$
   - **Round-Trip Efficiency:** $\eta_{\text{rt}} = 90\%$ ($\eta = \sqrt{0.90}$ applied symmetrically on charge and discharge)

---

## Quick Start

### Prerequisites
- Node.js `>= 22`

### Run Locally

```bash
git clone https://github.com/RaghavParasher/gridshift.git
cd gridshift
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Verification & Tests

```bash
npm run typecheck   # Strict TypeScript check (tsc --noEmit)
npm test            # Runs 5 physics, dispatch & edge-case tests
npm run build       # Static Next.js production build
```

---

## Project Structure

```text
gridshift/
├── src/
│   ├── app/
│   │   ├── globals.css                 # Dark lab styling & animated SVG dash flow
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── EnergyCharts.tsx            # 24h stacked kW/SoC chart & Smart vs Naive comparison
│   │   ├── GridShiftApp.tsx            # Simulator workbench, sliders, presets & CSV export
│   │   ├── MicrogridDiagram.tsx        # Animated SVG live power-flow schematic
│   │   └── ScienceModal.tsx            # STEM mathematical reference modal
│   └── lib/sim/
│       ├── microgrid.ts                # PV/Wind/Load models, BESS dispatch & upgrade advisor
│       └── types.ts                    # Simulation interfaces
├── tests/
│   └── gridshift.test.ts               # 5 unit tests for physics bounds & dispatch savings
└── DEMO_SCRIPT.md                      # 2:30 hackathon walkthrough script
```

---

## Acknowledgments

Built with **Next.js 15**, **React 19**, **TypeScript**, **Tailwind CSS**, and **Lucide Icons**, hosted on **Netlify**, and verified with Node's native test runner. AI coding assistance was used to accelerate scaffolding, UI iteration, and physics test verification.

---

<div align="center">

Built for **STEM For Tomorrow 2026** · [Live Simulator](https://gridshiftt.netlify.app/) · [Source Code](https://github.com/RaghavParasher/gridshift)

</div>
