from datetime import datetime
from pathlib import Path

# =============================
# ANSI COLORS
# =============================
RESET = "\033[0m"

GREEN  = "\033[92m"   # Deterministic
BLUE   = "\033[94m"   # Agentic AI
PURPLE = "\033[95m"   # Orchestrator / Warnings
GRAY   = "\033[90m"   # Info

WHITE  = "\033[97m"   # Headers
CYAN   = "\033[96m"

# =============================
# FILE SETUP
# =============================
LOG_FILE = Path("logs/system.log")
LOG_FILE.parent.mkdir(exist_ok=True)

# =============================
# INTERNAL HELPERS
# =============================
def _ts() -> str:
    return datetime.now().strftime("%H:%M:%S")

def _write(msg: str):
    with open(LOG_FILE, "a", encoding="utf-8") as f:
        f.write(msg + "\n")

# =============================
# PUBLIC LOGGER API
# =============================

def section(title: str):
    block = (
        f"\n{'=' * 80}\n"
        f"{title.center(80)}\n"
        f"{'=' * 80}"
    )
    print(f"{WHITE}{block}{RESET}")
    _write(block)

def log_orchestrator(msg: str):
    line = "ORCHESTRATOR STARTED!"
    print(f"{PURPLE}{line}{RESET}")
    _write(line)

def log_deterministic(component: str, msg: str):
    line = f"[{_ts()}] [DETERMINISTIC] [{component}] {msg}"
    print(f"{GREEN}{line}{RESET}")
    _write(line)

def log_ai(component: str, msg: str):
    line = f"[{_ts()}] [AI] [{component}] {msg}"
    print(f"{BLUE}{line}{RESET}")
    _write(line)

def log_info(component: str, msg: str):
    line = f"[{_ts()}] [INFO] [{component}] {msg}"
    print(f"{GRAY}{line}{RESET}")
    _write(line)

def log_warning(component: str, msg: str):
    line = f"[{_ts()}] [WARNING] [{component}] {msg}"
    print(f"{PURPLE}{line}{RESET}")
    _write(line)
