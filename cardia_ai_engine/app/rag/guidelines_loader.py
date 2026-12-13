import json
from pathlib import Path
from typing import Dict


GUIDELINES_PATH = Path("app/rag/guidelines_stub.json")


def load_guidelines() -> Dict:
    if not GUIDELINES_PATH.exists():
        return {}

    try:
        with open(GUIDELINES_PATH, "r") as f:
            return json.load(f)
    except Exception:
        return {}
