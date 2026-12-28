# CARDIA Web Prototype

A standalone, browser-first prototype of **CARDIA — Clinical Assessment, Reporting and Diagnostic Intelligent Agent**.

## Scope

This deployment contains the React/Vite application in `cardia_web_ui` only. It does not deploy the AI engine, LLM, sensor firmware, Android application, SIMBridge or chatbot backend.

## Prototype behaviour

- Uses synthetic sample readings and local browser state.
- Demonstrates monitoring, trends, movement-event, care-plan, guideline and profile workflows.
- LLM-dependent explanations are represented by local sample logic.
- Sensor-dependent views use simulated telemetry and must be labelled as simulated.
- Emergency call and SMS actions are simulated; the public prototype must never contact real phone numbers.
- Demo history is stored in browser localStorage and can be reset from Settings.

## Run locally

```bash
cd cardia_web_ui
npm ci
npm run dev
```

## Build

```bash
npm run build
```

## GitHub Pages

The repository workflow `.github/workflows/deploy-cardia-web.yml` builds the web app and deploys the static `dist` output when changes are pushed to `ui/prototype-rebuild`.

For the project site named `CARDIA`, the workflow uses the `/CARDIA/` base path. In GitHub, enable **Settings → Pages → Build and deployment → GitHub Actions**. This is a one-time repository setting.

## Safety and limitations

CARDIA is a research prototype, not a certified medical device. Sample data, simulated signals, rule outputs and care-plan text are fictional and must not be used for diagnosis, treatment or emergency decisions. A simulated state is not evidence of a real sensor connection.
