# GridShift — 2-Minute Demo Walkthrough Script

Use this pacing guide for your **STEM For Tomorrow 2026** video (2–5 min):

### 0:00 – 0:30 | Problem & Environmental Motivation
- Open **GridShift** on the **Peak Heatwave** preset at `18:00` (evening peak).
- **Say:** *"Hi! I’m Raghav, and this is **GridShift** for STEM For Tomorrow. Even when campuses install solar panels and batteries, naive controllers drain batteries too early—forcing buildings onto dirty fossil peaker plants between 5 and 9 PM. GridShift simulates a 24-hour clean microgrid so engineers and students can test carbon-aware dispatch."*

### 0:30 – 1:10 | Live 24h Schematic & Smart vs. Naive Comparison
- Click **Play 24h Cycle**, let it animate across morning -> midday solar surplus -> evening peak, then pause at `19:00`.
- Toggle **Dispatch Controller** between **Naive Greedy** and **Smart Carbon** and point to the **Dispatch Strategy Comparison** delta cards (`kg CO₂/day`, `$/day`, `kW peak`).
- **Say:** *"With Naive Greedy dispatch, the battery empties before peak hours. Switching to Smart Carbon dispatch reserves charge to shave the 665 gCO₂/kWh evening fossil peak—cutting both emissions and utility bills."*

### 1:10 – 1:45 | Weather Scenarios, Sensitivity Advisor & STEM Equations
- Switch weather to **Overcast & Gusty** to show wind surging while solar drops, then click **Apply Upgrade** on the **Sensitivity Optimization Advisor**.
- Open **STEM Equations** modal briefly to highlight the solar altitude curve, cubic wind model, and 90% round-trip battery efficiency ($\eta = \sqrt{0.90}$).

### 1:45 – 2:10 | Export CSV & Verification
- Click **Export 24h CSV**, mention `5/5` passing unit tests (`npm test`), and share the live Netlify + GitHub links.
