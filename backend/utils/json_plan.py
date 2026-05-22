import json
import re


def parse_manager_json(response: str) -> dict:
    """Parse manager work-plan JSON, tolerating markdown fences and extra text."""
    cleaned = response.strip()

    fence_match = re.search(r"```(?:json)?\s*([\s\S]*?)```", cleaned, re.IGNORECASE)
    if fence_match:
        cleaned = fence_match.group(1).strip()
    else:
        start = cleaned.find("{")
        end = cleaned.rfind("}")
        if start != -1 and end != -1 and end > start:
            cleaned = cleaned[start : end + 1]

    plan = json.loads(cleaned)
    if not isinstance(plan, dict):
        raise ValueError("Work plan must be a JSON object")
    if "agents" not in plan or not isinstance(plan["agents"], list):
        raise ValueError("Work plan missing 'agents' array")
    return plan
