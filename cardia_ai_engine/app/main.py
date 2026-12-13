from fastapi import FastAPI
from app.api.health import router as health_router
from app.api.agentic import router as agentic_router
from app.api.dashboard import router as dashboard_router
from app.api.heartbeat import router as heartbeat_router
from app.api.simulate import router as simulate_router
from app.api.reset import router as reset_router
from fastapi.middleware.cors import CORSMiddleware
from app.utils.logger import section, log_info
from app.api.history import router as history_router


app = FastAPI(
    title="CARDIA Backend",
    description="Offline-first Agentic AI backend for chronic care decision support",
    version="1.0.0"
)

def print_architecture():
    print("\nCARDIA • OFFLINE AGENTIC AI ARCHITECTURE")
    print("""
╔══════════════════════════════════════════════════════════════╗
║              FRONTEND: REACT DASHBOARD (OFFLINE)             ║
║    [ Simulation Control ] [ Trends ] [ Reasoning Display ]   ║
╚══════════════════════╤═══════════════════════════════════════╝
                       │ HTTP / REST (FastAPI)
                       ▼
┌──────────────────────────────────────────────────────────────┐
│               FASTAPI BACKEND (LOCAL SERVER)                 │
│                                                              │
│   ┌─────────────────────┐        ┌───────────────────────┐   │
│   │   LAYER 1: SAFETY   │        │ LAYER 2: INTELLIGENCE │   │
│   │   (Deterministic)   │        │    (Probabilistic)    │   │
│   ├─────────────────────┤        ├───────────────────────┤   │
│   │ • Risk Monitor      │        │ • Care Planner Agent  │   │
│   │ • Rule Engine       │        │ • Communication Agent │   │
│   │ • Vitals Check      │        │ • LLM (LM Studio)     │   │
│   └──────────┬──────────┘        └───────────┬───────────┘   │
│              │                               │               │
│              └────────►  ORCHESTRATOR  ◄─────┘               │
│                   (Safe Boundary & Logic)                    │
└──────────────────────────────┬───────────────────────────────┘
                               │ Read / Write
                     ┌─────────▼─────────┐
                     │    LOCAL MEMORY   │
                     │    (JSON/Logs)    │
                     └───────────────────┘

• Status: OFFLINE | 🔒 No Cloud | 🛡️ No Auth | ⚡ GPU Accelerated
    """)

print_architecture()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # hackathon safe
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routes
app.include_router(health_router)
app.include_router(agentic_router)
app.include_router(dashboard_router)
app.include_router(heartbeat_router)
app.include_router(simulate_router)
app.include_router(reset_router)
app.include_router(history_router)
from app.api.virtual_doctor import router as virtual_doctor_router

app.include_router(virtual_doctor_router)
