# CARDIA — Copilot / AI Agent Instructions ⚡

**Short summary:** CARDIA is an offline-first, privacy-first agentic AI backend for chronic care decision support. The project separates deterministic real-time safety logic (Layer 1) from Agentic AI planning and explanation (Layer 2). See `app/main.py` (print_architecture) and `README.html` for the design rationale.

---

## Quick start (developer / agent actions) ✅
- Run locally (Windows):
  - `venv\Scripts\activate` then
  - `uvicorn app.main:app --reload` (or use `run command.txt`)
- Inspect logs: `logs/system.log` (written with helper functions in `app/utils/logger.py`).
- Key APIs to call for tests:
  - `POST /run-agentic-flow` → triggers the full agentic workflow (`app/api/agentic.py`).
  - `POST /heartbeat/check` → deterministic real-time check (`app/api/heartbeat.py`).
  - `POST /simulate/log` → generate synthetic scenario data (see `app/api/simulate.py`).

---

## Big picture (what an AI assistant must know) 💡
- Two-layer architecture (see `app/main.py` printout):
  - Layer 1: Deterministic safety and monitoring (no AI). Files: `app/deterministic/*`, `app/agents/risk_monitor.py`.
  - Layer 2: Agentic AI (LLM used only for wording/explanation). Files: `app/agents/care_planner.py`, `app/agents/communicator.py`, `app/llm/lm_studio_client.py`.
- Orchestrator: `app/orchestrator/workflow.py` runs reading logs → deterministic risk evaluation → care plan & explanation (LLM optional) → update dashboard/history.
- Memory: file-based JSON in `app/memory/` and `backend/memory/` (examples: `health_logs.json`, `care_plan_history.json`, `care_plans.json`).

---

## Important conventions & invariants (do not break) ⚠️
- **No AI in real-time safety loops.** Deterministic checks (e.g., heartbeat) must not call the LLM.
- **AI is only for wording / rephrasing / explanation.** See `CarePlannerAgent._build_prompt` and `CommunicationAgent` for strict role prompts.
- **Fallback paths are required.** If LLM fails, `planner.fallback_plan()` and `communicator.fallback_explanation()` must return safe, deterministic content.
- **Prompts must not add medical advice or diagnoses.** Look for explicit guardrails in `care_planner` and `communicator` (strings like "DO NOT diagnose").
- **LLM usage is OpenAI-compatible** via `app/llm/lm_studio_client.py`. Messages must use the `role`/`content` format; temperature defaults are low (e.g., 0.2) to reduce invention.
- **Encrypt patient data at rest.** Files under `app/memory/` are encrypted using Fernet (see `app/utils/crypto.py`) and written encrypted by default. Use `redact_for_llm` (`app/utils/privacy.py`) to remove direct identifiers before sending any content to the LLM. Ensure the LLM never receives unredacted patient identifiers.

---

## Files to reference for patterns & examples 🔧
- Entry & architecture: `app/main.py`
- Orchestration: `app/orchestrator/workflow.py`
- Deterministic logic: `app/deterministic/*`, `app/agents/risk_monitor.py`
- Agentic modules: `app/agents/care_planner.py`, `app/agents/communicator.py`
- LLM client: `app/llm/lm_studio_client.py` (defaults: `base_url=http://localhost:1234/v1`, `model` set in orchestrator as `local-model`)
- Memory & persistence: `app/tools/read_logs.py`, `app/tools/update_history.py`, `app/tools/update_dashboard.py`, `app/memory/` JSON files
- RAG stub: `app/rag/guidelines_stub.json` and loader `app/rag/guidelines_loader.py` (optional—may be empty)
- Logging helpers: `app/utils/logger.py` (use `section`, `log_info`, `log_ai`, `log_deterministic` patterns)

---

## Practical editing guidance for AI agents ✍️
- When editing LLM prompts, preserve explicit guardrails ("DO NOT diagnose", "ONLY rephrase").
- Keep LLM temperature low when generating patient-facing text to avoid hallucination (see `CarePlannerAgent.generate_plan`).
- If you add new deterministic rules, update the corresponding tests or add a clear fallback in the agentic flow.
- When changing data shapes (care_plan, risk), update `update_dashboard`/`update_history` to avoid cache breakages; these functions expect keys such as `risk`, `care_plan`, and `explanation`.

---

## Debugging & testing tips 🐛
- Reproduce AI failures by running `POST /run-agentic-flow` and check `logs/system.log` for `log_ai` / `log_warning` messages.
- To test real-time behavior, POST to `/heartbeat/check` with `{"heart_rate": 125}` and confirm `gsm_alert_sent` toggles as expected.
- LM failures surface as exceptions in `LMStudioClient.chat()` (requests exceptions or non-2xx responses). Ensure LM Studio is running locally if testing LLM paths.

---

## Notes & small gotchas 💡
- `app/core/config.py` is currently empty — preferred place for future environment/config additions.
- RAG is a minimal stub (no embeddings, no vector DB). If you add RAG context, keep it offline and deterministic.
- There are no unit tests in the repo; add small, focused tests when touching deterministic or orchestration logic.

---

## Encryption & keys 🔐
- Uses Fernet from `cryptography`. The key is read from the environment variable `CARDIA_FERNET_KEY` if present. If not, a key is generated and stored at `app/core/fernet.key` (local dev convenience). **In production, set `CARDIA_FERNET_KEY` and keep the key secret.**
- Install dependencies: `pip install -r requirements.txt` (includes `cryptography`).

---

If anything in this file is unclear or you want more examples (e.g., sample prompts, tests to add), tell me what to expand and I'll iterate. 🙏
