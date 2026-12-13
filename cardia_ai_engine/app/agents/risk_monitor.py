class RiskMonitorAgent:
    """
    Deterministic risk evaluation.
    NO LLM usage.
    """

    def evaluate(self, logs: list) -> dict:


        # ✅ CASE 1: No data → LOW (baseline, not MEDIUM)
        if not logs:
            return {
                "risk_level": "LOW",
                "reason": "No abnormal vitals detected. Baseline monitoring state."
            }

        bp_values = []
        glucose_values = []
        hr_values = []

        for l in logs:
            # Defensive extraction
            if "blood_pressure" in l:
                bp_values.append(l["blood_pressure"])
            if "glucose" in l:
                glucose_values.append(l["glucose"])
            if "heart_rate" in l:
                hr_values.append(l["heart_rate"])

        # If still no usable vitals → LOW
        if not bp_values and not glucose_values and not hr_values:
            return {
                "risk_level": "LOW",
                "reason": "No valid vitals found. Continuing baseline monitoring."
            }

        avg_bp = sum(bp_values) / len(bp_values) if bp_values else 0
        avg_glucose = sum(glucose_values) / len(glucose_values) if glucose_values else 0
        avg_hr = sum(hr_values) / len(hr_values) if hr_values else 0

        # ✅ HIGH RISK (clear danger)
        if avg_bp >= 160 or avg_glucose >= 180 or avg_hr >= 115:
            return {
                "risk_level": "HIGH",
                "reason": "Multiple vitals significantly exceed safe thresholds."
            }

        # ✅ MEDIUM RISK (true intermediate)
        if avg_bp >= 140 or avg_glucose >= 150 or avg_hr >= 95:
            return {
                "risk_level": "MEDIUM",
                "reason": "Some vitals exceed ideal ranges. Lifestyle adjustments advised."
            }

        # ✅ LOW RISK (healthy)
        return {
            "risk_level": "LOW",
            "reason": "Vitals are within acceptable ranges. Continue current routine."
        }
        