from typing import Any

SENSITIVE_KEYS = {"patient_id","name","email","phone","dob","address","ssn","mrn"}


def _redact_value(v):
    if isinstance(v, str):
        return "[REDACTED]"
    if isinstance(v, (int,float)):
        return None
    if isinstance(v, dict):
        return redact_for_llm(v)
    if isinstance(v, list):
        return [ _redact_value(i) for i in v]
    return None


def redact_for_llm(obj: Any) -> Any:
    """Recursively redact known sensitive keys from dicts/lists.

    Preserves non-sensitive structured fields so LLMs get contextualized, but
    removes direct patient identifiers.
    """
    if isinstance(obj, dict):
        out = {}
        for k,v in obj.items():
            if k.lower() in SENSITIVE_KEYS:
                out[k] = "[REDACTED]"
            else:
                out[k] = redact_for_llm(v) if isinstance(v, (dict,list)) else v
        return out
    if isinstance(obj, list):
        return [redact_for_llm(i) for i in obj]
    return obj
