# Douyin Xiaozhan Platform Agent Instructions (Claude Code)

Follow all routing rules and safety guardrails in [AGENTS.md](./AGENTS.md). This plugin targets **Douyin Xiaozhan (Interactive Content, NOT Douyin MiniGame `tt.*`)** using a **1 Outcome-Driven Growth Brain + 5 Execution Engines** architecture (v1.0):

### Strategic Brain (load first for open-ended product, viral feed, or matrix growth goals)
- `skills/douyin-xiaozhan-growth-brain/SKILL.md` — Autonomous Douyin Xiaozhan Product & Growth Brain optimizing the **5+1 Outcome Model** (**Feed Penetration & Detail CTR, Playable Polish & Stability, Follower & Comment Virality, Rapid Matrix Compounding, Execution Efficiency + Compliance/Container Veto**) with 4-stage dynamic weights, 6-signal sensing, and 5-step conversion chains.

### 5 Execution Engines
- `skills/douyin-xiaozhan-dev-sdk/SKILL.md` — Global `dy` SDK, Mobile/PC engine boundaries (no `tt.*`, no `openplay`, PC no DOM/`<input>`/Godot/network), DOM-to-Canvas migration, PC `PC-BC-01`–`PC-BC-18` badcases
- `skills/douyin-xiaozhan-container-ux/SKILL.md` — Template 2 Feed/Cover/Detail specs, `dy.watchSafeArea` symmetric safe width, 44pt right edge heatzone, zero business modal/Toast
- `skills/douyin-xiaozhan-cloud-media/SKILL.md` — 500KB `loadArchive`/`saveArchive` (first-read guard & 3s throttle + portable `scripts/dy-cloud-archive.js`), offscreen video `paintTo`, 44.1kHz MP3 audio & perf baselines
- `skills/douyin-xiaozhan-release-debug/SKILL.md` — `douyin-interact-bridge-cli` exit codes & `40380` invite gate, dual-DPR selftest, `pack-pc`/`upload-pc`, draft overwrite guard, GameDock iOS 17.4+ debug & `scripts/preflight-check.mjs`
- `skills/douyin-xiaozhan-content-growth/SKILL.md` — 3-second feed hooks, 1–30 char titles, 3:4 covers, comment virality & 24–72h matrix iteration
