import random
from datetime import date
from typing import Dict


class SyntheticHealthDataGenerator:
    """
    Generates synthetic health data for demo and testing.
    Deterministic ranges per risk scenario.
    """

    def generate(self, scenario: str) -> Dict:
        scenario = scenario.upper()

        if scenario == "LOW":
            return self._low_risk()

        if scenario == "MEDIUM":
            return self._medium_risk()

        if scenario == "HIGH":
            return self._high_risk()

        raise ValueError("Invalid scenario")

    def _low_risk(self) -> Dict:
        return {
            "date": date.today().isoformat(),
            "heart_rate": random.randint(65, 90),
            "bp_systolic": random.randint(115, 130),
            "bp_diastolic": random.randint(75, 85),
            "glucose": random.randint(90, 120)
        }

    def _medium_risk(self) -> Dict:
        return {
            "date": date.today().isoformat(),
            "heart_rate": random.randint(95, 110),
            "bp_systolic": random.randint(140, 155),
            "bp_diastolic": random.randint(88, 95),
            "glucose": random.randint(150, 180)
        }

    def _high_risk(self) -> Dict:
        return {
            "date": date.today().isoformat(),
            "heart_rate": random.randint(112, 130),
            "bp_systolic": random.randint(160, 180),
            "bp_diastolic": random.randint(95, 105),
            "glucose": random.randint(185, 240)
        }
