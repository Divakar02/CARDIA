from typing import Dict, List


def select_guidelines(guidelines: Dict, risk_level: str) -> List[str]:
    selected = []

    if not guidelines:
        return selected

    selected.extend(guidelines.get("general_principles", []))

    risk_key = risk_level.lower()

    ht = guidelines.get("hypertension_support", {})
    db = guidelines.get("diabetes_support", {})

    selected.extend(ht.get(risk_key, []))
    selected.extend(db.get(risk_key, []))

    return selected
