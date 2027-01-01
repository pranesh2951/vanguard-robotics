# Vanguard Robotics — Tactical Dispatch & Simulation

Consolidated engineering repository combining the **RPF Vanguard Command & Tactical Dispatch** frontends (`v1` / `v2`) and **Vanguard Robotics Simulation** (`v2` / `v3`) developed by **Team Grus Minions (`grusminions`)**.

## Architecture (Simulated)

```mermaid
flowchart LR
    UI["Tactical Dispatch UI\n(React + TypeScript)"] <--> Sim["Kinematics & Scenario Simulation\n(simulation/)"]
    UI --> Py["Auxiliary Python Scripts\n(app.py / main.py)"]
    UI --> Vault["Audit & Telemetry Views\n(Simulated Data)"]
```

> **Simulation Notice:** All robotic telemetry, threat radar, and dispatch behaviors in this repository are **simulated prototypes**. No physical robotic hardware integration is active here.

## Repository Structure

- `rpf-vanguard-command-&-tactical-dispatch/` — v1 command prototype
- `rpf-vanguard-command-&-tactical-dispatch_v2/` — v2 command & dispatch UI
- `simulation/` — Simulation modules (`Vanguard_simulation_v2/`, `.devcontainer/`) merged with commit history preserved
- `.github/workflows/ci.yml` — Automated Python syntax CI check

## Technology Stack

TypeScript · React · Python · Dart · CSS · HTML

## Validation & Status

- **Maturity:** `Prototype`
- **CI:** Python `compileall` workflow passing on `main`. Cached `.pyc` artifacts removed and gitignored.
- **Limitations:** Frontend build & automated unit tests are pending manifest normalization.

## Attribution & License

Original authorship: **Team Grus Minions (`grusminions`)** with commit history preserved via `git subtree`. See [ATTRIBUTION.md](./ATTRIBUTION.md) and [LICENSE](./LICENSE) (Apache-2.0).
