# Trilobite: A Tri-Tier Embodied Control and Multi-Body Orchestration Engine

Trilobite (Tri-tier Limb Orchestration & Bodied Interaction Engine, named after the three-lobed Paleozoic arthropod) is a three-tier control and orchestration architecture for Physical AI and embodied Agents, currently being prepared for public release on [GitHub](https://github.com/cyberyimein/trilobite). Its unified single-arm and dual-arm runtime has been validated in ManiSkill3, passing 11 of 15 official tabletop manipulation tasks zero-shot using vision and proprioceptive telemetry (including both dual-arm handover tasks).

## Background and Goal

Trilobite is built around three working assumptions about embodied AI systems:

1. **Hardware provides native low-level control primitives**: modern and future robotic hardware natively handles grasping, tactile sensing, force control, and hard safety limits, so high-level models should not be hand-computing joint torques.
2. **Direct body-driving models will keep getting faster and cheaper**: whether the real-time actuation layer converges on JEPA, fast lightweight LLMs, or VLAs, models directly driving physical hardware will continue to improve in latency and cost.
3. **Strong general models naturally delegate motion downward and handle broader work upward**: once capable models can direct physical control, the right division of labor is to abstract motion into structured goals for lower-tier models while freeing the upper model to execute general-purpose AI workflows.

A representative target scenario is a remote cloud-hosted Brain temporarily inhabiting an inspection robot inside a mechanical station to investigate a fault zone. The local Cerebellum and low-level hardware controllers drive the robot safely to the site; once on location, the same Brain attaches domain Skills and external context through an Agent Harness and shifts seamlessly into a general-purpose maintenance Agent.

## Design and Implementation

Trilobite separates embodied execution into three distinct tiers mirroring the trilobite's tripartite form:

- **Hardware & Reflex Layer (L0 / Spinal Runtime)**: exposes hardware-specific physical primitives—grasp force holding, omnidirectional compliant touch-stop (`CONTACT_STOP`), collision emergency stop locks (`COLLISION_ESTOP`) with verifiable recovery, base-centered workspace geofencing, and dual-arm clearance guards. Isolating per-limb state into `ArmRuntime` (reflexes, motion control, body memory) while sharing `WorldRuntime` (dynamic spatial memory, object ownership, unified physical clock) lets one runtime drive both single-arm and dual-arm embodiments without cross-arm observation leaks, force-control interference, or stale attachment state.
- **Cerebellum Layer**: interfaces directly with specific embodiments to drive the body at high frequency. Each limb maintains its own Cerebellum context, receiving bounded stage Goals, visual anchors, and safety constraints from the Brain, and emitting structured atomic opcodes (`move_to`, `descend`, `grip`, `align_pixel`) from live wrist/base RGB-D views and depth probes without carrying long-horizon planning burden.
- **Brain Layer**: a low-frequency, event-driven strategic planner and general Agent layer. Woken only on task start, stage completion, timeouts, safety locks, or lookahead requests, it handles task decomposition, cross-arm handover and parking coordination, read-only kinematic motion preview (`PREVIEW_MOTION`), and lock recovery. Because the Brain is decoupled from limb specifics, it is designed to plug directly into an upper Agent Harness to mount Skills and handle general non-motor tasks.

## Current Capabilities

- **Unified single-arm and dual-arm runtime**: one spinal and scheduling backbone supports both single-arm and dual-arm coordination, including read-only kinematic reachability previews (planning midline handovers when one arm cannot reach the goal) and closed-loop recovery from collision locks.
- **11 / 15 zero-shot pass rate on official ManiSkill3 tabletop tasks**: evaluated with lightweight models (`deepseek-v4.1-flash-1214`) for both Brain and Cerebellum, using vision and proprioception with no task-specific fine-tuning:
  - **Dual-arm coordination (`seed=0`, 2 / 2 passed)**: `TwoRobotPickCube-v1` (875 steps, `$0.035`) and `TwoRobotStackCube-v1` (1660 steps, `$0.142`, including autonomous midline handover, peer-arm parking, and live `COLLISION_ESTOP` recovery).
  - **Single-arm tabletop (`seed=3407`, 9 / 13 passed)**: `PickCube-v1`, `PickSingleYCB-v1`, `StackCube-v1`, `PushCube-v1`, `PullCube-v1`, `PlaceSphere-v1`, `LiftPegUpright-v1`, `PokeCube-v1`, and the three-cube `StackPyramid-v1` (623 steps, `$0.032`).
- **Observability console and resumable benchmarking**: includes a standalone read-only Web Dashboard for replaying wrist/base RGB-D frames, heightmap HUDs, Brain diagnoses, and reflex traces, plus a disconnect-resilient resumable benchmark runner.

## Boundaries and Tradeoffs

Current validation is scoped to Panda single-arm and dual-arm tabletop tasks in ManiSkill3 simulation. Real physical hardware, mobile manipulators (such as Fetch), multi-fingered dexterous hands, and humanoid/quadruped embodiments are not yet integrated.

The four remaining failed tasks (`PlugCharger-v1`, `PegInsertionSide-v1`, `PullCubeTool-v1`, `RollBall-v1`) highlight the current boundary of a vision-driven LLM Cerebellum on millimeter-scale insertion and continuous dynamic tool control—for example, `PlugCharger-v1` reached `2.18 cm` and `1.0°` from the receptacle before running out of steps, showing that fine insertion still benefits from higher-frequency local visuotactile policies. Dual-arm collision protection currently guards TCP segments, held-object buffers, and rotation clearance rather than full 7-DoF link-mesh geometry.

Remote cloud Brain embodiment with dynamic Skill switching for general maintenance workflows is the architectural direction; the current milestone validates the embodied control, dual-arm coordination, and event-wake backbone, while upper Harness/Skill integration and multi-embodiment adapters remain next-phase work.

## Status and Next Step

The codebase passes 129 TypeScript tests and 202 Python unit tests and establishes an 11 / 15 zero-shot tabletop baseline on ManiSkill3. Repository cleanup is underway for public release on GitHub under the Trilobite name.

Next steps follow two tracks: formalizing an Embodiment Adapter layer to support additional arm morphologies and mobile bases under the same Brain/Cerebellum protocol, and connecting the Brain layer to an upper Agent Harness and Skill system to test end-to-end transitions from physical navigation to general-purpose diagnostic work.

## Technology Stack

TypeScript / Node.js / Python / FastAPI / WebSocket / ManiSkill3 / SAPIEN / OpenRouter / YAML / HTML & Canvas Dashboard
