from typing import Any


def normalize_agent_result(agent: dict, result: Any) -> dict:
    """Turn gather() output into a consistent agent result dict."""
    if isinstance(result, Exception):
        return {
            "role": agent["role"],
            "name": agent["role"],
            "emoji": "⚠️",
            "output": f"Error: {result}",
            "status": "error",
        }
    if isinstance(result, dict) and result.get("role"):
        return result
    return {
        "role": agent["role"],
        "name": agent["role"],
        "emoji": "⚠️",
        "output": "Error: invalid agent response",
        "status": "error",
    }
