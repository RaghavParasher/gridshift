# GridShift — Clean-Energy Microgrid & Carbon Dispatch Simulator

Built for **STEM For Tomorrow 2026** (*Track: Environmental Science & Sustainability*).

**GridShift** is an interactive 24-hour microgrid physics simulator and carbon-aware battery dispatch workbench. Explore how solar PV, wind turbines, battery energy storage systems (BESS), and EV charging demand interact across realistic weather conditions—and compare **Naive Self-Consumption** against **Smart Carbon-Aware Peak Shaving**.

---

## Key Features

- **24-Hour Physics & Weather Modeling:** Simulates raised-sine solar PV irradiance with cloud attenuation, cubic wind turbine power curves (cut-in $3\,\text{m/s}$, rated $12\,\text{m/s}$, cut-out $25\,\text{m/s}$), diurnal building + EV loads, and duck-curve grid carbon intensity ($\text{gCO}_2/\text{kWh}$).
- **Live Animated Power-Flow Schematic:** Play/Pause the 24-hour cycle or scrub any hour (`00:00–23:00`) to inspect live kW flows between Solar, Wind, Battery Bank, Campus + EV Load, and Utility Grid.
- **Smart Carbon-Aware vs. Naive Dispatch:** Preserves battery reserve during low-carbon midday hours (with optional clean off-peak pre-charging) to shave high-carbon evening fossil peakers (`17:00–21:00`).
- **Sensitivity Optimization Advisor:** Evaluates marginal $\text{CO}_2$ and tariff savings across battery, solar, and wind expansions and applies upgrades in one click.
- **STEM Equations & 24h CSV Export:** Built-in mathematical reference modal and downloadable hourly simulation CSV.

---

## Quick Start & Verification

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run typecheck   # Strict TypeScript check
npm test            # 5 physics & dispatch verification tests
npm run build       # Static Next.js production build
```
